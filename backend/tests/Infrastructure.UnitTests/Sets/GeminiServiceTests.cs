using System.Net;
using System.Text;
using Application.Common.Dtos;
using Application.Common.Errors;
using Domain.Sets;
using FluentAssertions;
using Infrastructure.ExternalServices.Gemini;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Xunit;

namespace Infrastructure.UnitTests.Sets;

public class GeminiServiceTests
{
    private const string FakeApiKey = "fake-test-api-key-12345";
    private readonly IOptions<GeminiOptions> _options = Options.Create(new GeminiOptions
    {
        ApiKey = FakeApiKey,
        BaseUrl = "https://generativelanguage.googleapis.com/v1beta/",
        Model = "gemini-2.5-flash",
        TimeoutSeconds = 30
    });

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldParseDraftAndAttachApiKey_WhenGeminiReturnsValidJson()
    {
        // Arrange
        const string cannedGeminiResponse = """
        {
          "steps": [
            {
              "type": "model_output",
              "content": [
                {
                  "type": "text",
                  "text": "```json\n{\n  \"name\": \"Spanish Basics\",\n  \"description\": \"Everyday phrases\",\n  \"flashcards\": [\n    {\n      \"term\": \"Hola\",\n      \"definition\": \"Hello\"\n    },\n    {\n      \"term\": \"Gracias\",\n      \"definition\": \"Thank you\"\n    }\n  ]\n}\n```"
                }
              ]
            }
          ],
          "usageMetadata": {
            "promptTokenCount": 42,
            "candidatesTokenCount": 38,
            "totalTokenCount": 80
          }
        }
        """;

        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(cannedGeminiResponse, Encoding.UTF8, "application/json")
        });

        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        var request = new GenerateSetDraftRequest(
            Prompt: "Spanish greetings",
            Type: SetType.Language,
            FromLang: "es",
            ToLang: "en",
            CardsCount: 2
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsRight.Should().BeTrue();
        result.IfRight(draft =>
        {
            draft.Name.Should().Be("Spanish Basics");
            draft.Description.Should().Be("Everyday phrases");
            draft.Flashcards.Should().HaveCount(2);
            draft.Flashcards[0].Term.Should().Be("Hola");
            draft.Flashcards[0].Definition.Should().Be("Hello");
            draft.Flashcards[1].Term.Should().Be("Gracias");
            draft.Flashcards[1].Definition.Should().Be("Thank you");
        });

        // Verify request headers and target URL
        mockHandler.LastRequest.Should().NotBeNull();
        mockHandler.LastRequest!.RequestUri!.ToString().Should().Be("https://generativelanguage.googleapis.com/v1beta/interactions");
        mockHandler.LastRequest.Headers.GetValues("x-goog-api-key").Should().Contain(FakeApiKey);
    }

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldReturnRateLimitExceeded_WhenGeminiReturns429()
    {
        // Arrange
        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.TooManyRequests));
        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        var request = new GenerateSetDraftRequest(
            Prompt: "Chemistry",
            Type: SetType.Subject,
            FromLang: "en",
            ToLang: "en",
            CardsCount: 5
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.RateLimitExceeded>();
            error.Message.Should().Contain("rate limit");
        });
    }

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldReturnServiceUnavailable_WhenGeminiReturns500()
    {
        // Arrange
        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.InternalServerError)
        {
            Content = new StringContent("Internal server error from Google", Encoding.UTF8, "text/plain")
        });

        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        var request = new GenerateSetDraftRequest(
            Prompt: "Physics",
            Type: SetType.Subject,
            FromLang: "en",
            ToLang: "en",
            CardsCount: 3
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.ServiceUnavailable>();
            error.Message.Should().Contain("500");
        });
    }

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldReturnInvalidResponse_WhenGeminiReturnsNonJsonText()
    {
        // Arrange
        const string nonJsonResponse = """
        {
          "steps": [
            {
              "type": "model_output",
              "content": [
                {
                  "type": "text",
                  "text": "I am sorry, but I cannot fulfill this request."
                }
              ]
            }
          ]
        }
        """;

        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(nonJsonResponse, Encoding.UTF8, "application/json")
        });

        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        var request = new GenerateSetDraftRequest(
            Prompt: "Invalid prompt",
            Type: SetType.Language,
            FromLang: "en",
            ToLang: "es",
            CardsCount: 2
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.InvalidResponse>();
        });
    }

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldIncludeBase64ImageInPayload_WhenFileStreamProvided()
    {
        // Arrange
        var imageBytes = new byte[] { 10, 20, 30, 40, 50 };
        var expectedBase64 = Convert.ToBase64String(imageBytes);

        const string cannedResponse = """
        {
          "steps": [
            {
              "type": "model_output",
              "content": [
                {
                  "type": "text",
                  "text": "{ \"name\": \"From Image\", \"flashcards\": [{ \"term\": \"T\", \"definition\": \"D\" }] }"
                }
              ]
            }
          ]
        }
        """;

        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(cannedResponse, Encoding.UTF8, "application/json")
        });

        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        using var fileStream = new MemoryStream(imageBytes);
        var request = new GenerateSetDraftRequest(
            Prompt: null,
            Type: SetType.Language,
            FromLang: "en",
            ToLang: "uk",
            CardsCount: 1,
            FileStream: fileStream,
            ContentType: "image/jpeg"
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsRight.Should().BeTrue();
        mockHandler.LastRequestBody.Should().NotBeNull();
        mockHandler.LastRequestBody.Should().Contain(expectedBase64);
        mockHandler.LastRequestBody.Should().Contain("image/jpeg");
        mockHandler.LastRequestBody.Should().Contain("\"type\":\"image\"");
    }

    [Fact]
    public async Task GenerateSetDraftAsync_ShouldUseDocumentTypeInPayload_WhenPdfFileProvided()
    {
        // Arrange
        var pdfBytes = new byte[] { 37, 80, 68, 70, 45, 49 }; // %PDF-1
        var expectedBase64 = Convert.ToBase64String(pdfBytes);

        const string cannedResponse = """
        {
          "steps": [
            {
              "type": "model_output",
              "content": [
                {
                  "type": "text",
                  "text": "{ \"name\": \"From PDF\", \"flashcards\": [{ \"term\": \"PDF Term\", \"definition\": \"PDF Def\" }] }"
                }
              ]
            }
          ]
        }
        """;

        var mockHandler = new MockHttpMessageHandler(_ => new HttpResponseMessage(HttpStatusCode.OK)
        {
            Content = new StringContent(cannedResponse, Encoding.UTF8, "application/json")
        });

        using var httpClient = new HttpClient(mockHandler) { BaseAddress = new Uri(_options.Value.BaseUrl) };
        var service = new GeminiService(httpClient, _options, NullLogger<GeminiService>.Instance);

        using var fileStream = new MemoryStream(pdfBytes);
        var request = new GenerateSetDraftRequest(
            Prompt: "Extract from PDF",
            Type: SetType.Subject,
            FromLang: "en",
            ToLang: "en",
            CardsCount: 1,
            FileStream: fileStream,
            ContentType: "application/pdf"
        );

        // Act
        var result = await service.GenerateSetDraftAsync(request);

        // Assert
        result.IsRight.Should().BeTrue();
        mockHandler.LastRequestBody.Should().NotBeNull();
        mockHandler.LastRequestBody.Should().Contain(expectedBase64);
        mockHandler.LastRequestBody.Should().Contain("application/pdf");
        mockHandler.LastRequestBody.Should().Contain("\"type\":\"document\"");
    }

    private class MockHttpMessageHandler(Func<HttpRequestMessage, HttpResponseMessage> handler) : HttpMessageHandler
    {
        public HttpRequestMessage? LastRequest { get; private set; }
        public string? LastRequestBody { get; private set; }

        protected override async Task<HttpResponseMessage> SendAsync(
            HttpRequestMessage request,
            CancellationToken cancellationToken)
        {
            LastRequest = request;
            if (request.Content is not null)
            {
                LastRequestBody = await request.Content.ReadAsStringAsync(cancellationToken);
            }

            return handler(request);
        }
    }
}
