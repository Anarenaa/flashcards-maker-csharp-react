using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using Application.Common.Dtos;
using Application.Common.Errors;
using Application.Common.Interfaces.ExternalServices;
using Domain.Sets;
using LanguageExt;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace Infrastructure.ExternalServices.Gemini;

public class GeminiService(
    HttpClient httpClient,
    IOptions<GeminiOptions> options,
    ILogger<GeminiService> logger) : IAiService
{
    private readonly GeminiOptions _options = options.Value;
    private static readonly JsonSerializerOptions JsonOptions = new()
    {
        PropertyNameCaseInsensitive = true
    };

    public async Task<Either<AiError, GeneratedSetDraftDto>> GenerateSetDraftAsync(
        GenerateSetDraftRequest request,
        CancellationToken cancellationToken = default)
    {
        var promptText = BuildPrompt(request);
        object inputData;

        if (request.FileStream is not null && request.FileStream.Length > 0)
        {
            if (request.FileStream.CanSeek)
            {
                request.FileStream.Position = 0;
            }

            using var memoryStream = new MemoryStream();
            await request.FileStream.CopyToAsync(memoryStream, cancellationToken);
            var fileBytes = memoryStream.ToArray();
            var mimeType = request.ContentType ?? "image/jpeg";
            var fileType = mimeType.StartsWith("image/", StringComparison.OrdinalIgnoreCase) ? "image" : "document";

            inputData = new object[]
            {
                new { type = "text", text = promptText },
                new { type = fileType, data = Convert.ToBase64String(fileBytes), mime_type = mimeType }
            };
        }
        else
        {
            inputData = promptText;
        }

        var requestBody = new { model = _options.Model, input = inputData };
        var rawResult = await ExecutePromptAsync(requestBody, $"Set Draft Generation ('{request.Prompt ?? "image-only"}')", cancellationToken);

        return rawResult.Bind(rawText =>
        {
            try
            {
                var cleanJson = CleanJsonFences(rawText);
                var parsed = JsonSerializer.Deserialize<RawGeneratedSet>(cleanJson, JsonOptions);

                if (parsed is null || string.IsNullOrWhiteSpace(parsed.Name))
                {
                    return (Either<AiError, GeneratedSetDraftDto>)new AiError.InvalidResponse("Parsed AI set response was empty or malformed.");
                }

                var cardDrafts = parsed.Flashcards
                    .Where(c => !string.IsNullOrWhiteSpace(c.Term) && !string.IsNullOrWhiteSpace(c.Definition))
                    .Select(c => new GeneratedFlashcardDraftDto(c.Term.Trim(), c.Definition.Trim()))
                    .ToList();

                var draftDto = new GeneratedSetDraftDto(parsed.Name.Trim(), parsed.Description?.Trim() ?? string.Empty, cardDrafts);
                return (Either<AiError, GeneratedSetDraftDto>)draftDto;
            }
            catch (Exception ex)
            {
                logger.LogError(ex, "Failed to parse JSON response from Gemini: {RawText}", rawText);
                return (Either<AiError, GeneratedSetDraftDto>)new AiError.InvalidResponse("Failed to parse JSON response from Gemini.");
            }
        });
    }

    private static string BuildPrompt(GenerateSetDraftRequest request)
    {
        var countText = request.CardsCount.HasValue ? $"Generate {request.CardsCount} cards. " : "";
        var typeInstruction = request.Type == SetType.Language
            ? $"From {request.FromLang} to {request.ToLang}. For each flashcard, the term must be in {request.FromLang} and the definition must be its direct translation into {request.ToLang} (not an explanation or definition). "
            : $"In {request.ToLang}. For each flashcard, the definition must be a clear definition or explanation of the concept in {request.ToLang} (not a translation). ";

        var fileDescriptor = request.ContentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true
            ? "image"
            : "file";

        var basePrompt = string.IsNullOrWhiteSpace(request.Prompt)
            ? $"Extract all key terms, concepts, vocabulary, and definitions from the provided {fileDescriptor} to create a comprehensive flashcard set."
            : request.Prompt.Trim().TrimEnd('.') + ".";

        if (!string.IsNullOrWhiteSpace(request.Prompt) && request.FileStream is not null)
        {
            basePrompt += $" Use the provided {fileDescriptor} as additional reference context.";
        }

        return $"{basePrompt} " +
               $"Type \"{request.Type.Value}\". " +
               countText +
               typeInstruction +
               "Format ONLY as a valid JSON object: " +
               "{ \"name\": \"...\", \"description\": \"...\", \"flashcards\": [{ \"term\": \"...\", \"definition\": \"...\" }] }. " +
               "Make response clear and concise. Without transcription. Terms and definitions should be short enough to write easily.";
    }

    private async Task<Either<AiError, string>> ExecutePromptAsync(
        object requestBody,
        string contextName,
        CancellationToken cancellationToken)
    {
        try
        {
            using var requestMessage = new HttpRequestMessage(HttpMethod.Post, "interactions")
            {
                Content = JsonContent.Create(requestBody)
            };

            if (!string.IsNullOrWhiteSpace(_options.ApiKey))
            {
                requestMessage.Headers.Add("x-goog-api-key", _options.ApiKey);
            }

            using var response = await httpClient.SendAsync(requestMessage, cancellationToken);

            if (response.StatusCode == HttpStatusCode.TooManyRequests)
            {
                logger.LogWarning("Gemini rate limit hit during {Context}", contextName);
                return new AiError.RateLimitExceeded();
            }

            if (!response.IsSuccessStatusCode)
            {
                var errorBody = await response.Content.ReadAsStringAsync(cancellationToken);
                logger.LogWarning("Gemini returned {StatusCode} during {Context}: {ErrorBody}", response.StatusCode, contextName, errorBody);
                return new AiError.ServiceUnavailable($"AI service returned status {(int)response.StatusCode}.");
            }

            var jsonContent = await response.Content.ReadAsStringAsync(cancellationToken);
            var geminiResponse = JsonSerializer.Deserialize<GeminiResponse>(jsonContent, JsonOptions);

            try
            {
                using var doc = JsonDocument.Parse(jsonContent);
                var usage = ExtractUsage(doc);
                if (usage is not null)
                {
                    logger.LogInformation(
                        "Gemini Tokens Used ({Context}) -> Prompt: {Prompt}, Candidates: {Candidates}, Total: {Total}",
                        contextName,
                        usage.Value.Prompt,
                        usage.Value.Candidates,
                        usage.Value.Total
                    );
                }
                else
                {
                    logger.LogInformation("Gemini completed ({Context}), but Google did not return token usage metadata.", contextName);
                }
            }
            catch (Exception ex)
            {
                logger.LogDebug(ex, "Could not extract usage metadata from Gemini response");
            }

            var text = geminiResponse?.Steps?
                .FirstOrDefault(s => s.Type == "model_output")?.Content?
                .FirstOrDefault(c => c.Type == "text")?.Text;

            if (string.IsNullOrWhiteSpace(text))
            {
                return new AiError.InvalidResponse("Gemini returned an empty text output.");
            }

            return text;
        }
        catch (OperationCanceledException)
        {
            throw;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unexpected error communicating with Gemini during {Context}", contextName);
            return new AiError.ServiceUnavailable("Failed to communicate with AI service.");
        }
    }

    private static string CleanJsonFences(string raw)
    {
        var text = raw.Trim();
        if (text.StartsWith("```json", StringComparison.OrdinalIgnoreCase))
        {
            text = text[7..];
        }
        else if (text.StartsWith("```", StringComparison.OrdinalIgnoreCase))
        {
            text = text[3..];
        }

        if (text.EndsWith("```", StringComparison.OrdinalIgnoreCase))
        {
            text = text[..^3];
        }

        return text.Trim();
    }

    private static (int Prompt, int Candidates, int Total)? ExtractUsage(JsonDocument doc)
    {
        if (doc.RootElement.TryGetProperty("usageMetadata", out var usage) ||
            doc.RootElement.TryGetProperty("usage_metadata", out usage) ||
            doc.RootElement.TryGetProperty("usage", out usage))
        {
            return (
                GetInt(usage, "promptTokenCount", "prompt_token_count", "promptTokens", "total_input_tokens", "totalInputTokens", "input_tokens", "inputTokens"),
                GetInt(usage, "candidatesTokenCount", "candidates_token_count", "candidatesTokens", "total_output_tokens", "totalOutputTokens", "output_tokens", "outputTokens"),
                GetInt(usage, "totalTokenCount", "total_token_count", "totalTokens", "total_tokens")
            );
        }

        if (doc.RootElement.TryGetProperty("steps", out var steps) && steps.ValueKind == JsonValueKind.Array)
        {
            foreach (var step in steps.EnumerateArray())
            {
                if (step.TryGetProperty("usageMetadata", out usage) ||
                    step.TryGetProperty("usage_metadata", out usage) ||
                    step.TryGetProperty("usage", out usage))
                {
                    return (
                        GetInt(usage, "promptTokenCount", "prompt_token_count", "promptTokens", "total_input_tokens", "totalInputTokens", "input_tokens", "inputTokens"),
                        GetInt(usage, "candidatesTokenCount", "candidates_token_count", "candidatesTokens", "total_output_tokens", "totalOutputTokens", "output_tokens", "outputTokens"),
                        GetInt(usage, "totalTokenCount", "total_token_count", "totalTokens", "total_tokens")
                    );
                }
            }
        }

        return null;
    }

    private static int GetInt(JsonElement element, params string[] propertyNames)
    {
        foreach (var name in propertyNames)
        {
            if (element.TryGetProperty(name, out var prop) && prop.TryGetInt32(out var value))
            {
                return value;
            }
        }
        return 0;
    }

    private class GeminiResponse
    {
        [JsonPropertyName("steps")]
        public List<GeminiStep>? Steps { get; set; }

        [JsonPropertyName("usageMetadata")]
        public GeminiUsage? Usage { get; set; }
    }

    private class GeminiStep
    {
        [JsonPropertyName("type")]
        public string? Type { get; set; }

        [JsonPropertyName("content")]
        public List<GeminiContent>? Content { get; set; }
    }

    private class GeminiContent
    {
        [JsonPropertyName("type")]
        public string? Type { get; set; }

        [JsonPropertyName("text")]
        public string? Text { get; set; }
    }

    private class GeminiUsage
    {
        [JsonPropertyName("promptTokenCount")]
        public int PromptTokens { get; set; }

        [JsonPropertyName("candidatesTokenCount")]
        public int CandidatesTokens { get; set; }

        [JsonPropertyName("totalTokenCount")]
        public int TotalTokens { get; set; }
    }

    private class RawGeneratedSet
    {
        [JsonPropertyName("name")]
        public string Name { get; set; } = string.Empty;

        [JsonPropertyName("description")]
        public string Description { get; set; } = string.Empty;

        [JsonPropertyName("flashcards")]
        public List<RawGeneratedFlashcard> Flashcards { get; set; } = [];
    }

    private class RawGeneratedFlashcard
    {
        [JsonPropertyName("term")]
        public string Term { get; set; } = string.Empty;

        [JsonPropertyName("definition")]
        public string Definition { get; set; } = string.Empty;
    }
}
