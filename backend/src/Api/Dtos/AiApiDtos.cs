using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using Domain.Sets;

namespace Api.Dtos;

public class GenerateSetDraftApiRequest : IValidatableObject
{
    public const long MaxFileSizeBytes = 10 * 1024 * 1024; // 10 MB

    public static readonly Dictionary<string, string> AllowedExtensionToMimeType = new(StringComparer.OrdinalIgnoreCase)
    {
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png",
        [".webp"] = "image/webp",
        [".heic"] = "image/heic",
        [".pdf"] = "application/pdf",
        [".txt"] = "text/plain",
        [".md"] = "text/markdown",
        [".csv"] = "text/csv"
    };

    public string? Prompt { get; set; }

    [Required]
    [DefaultValue(SetTypeValues.Language)]
    public required string Type { get; set; } = SetTypeValues.Language;

    [Required]
    public required string FromLang { get; set; }

    [Required]
    public required string ToLang { get; set; }

    public int? CardsCount { get; set; }

    public IFormFile? File { get; set; }

    public string? ResolveContentType()
    {
        if (File is null) return null;

        var ext = Path.GetExtension(File.FileName);
        if (!string.IsNullOrEmpty(ext) && AllowedExtensionToMimeType.TryGetValue(ext, out var mime))
        {
            return mime;
        }

        try
        {
            return File.ContentType;
        }
        catch
        {
            return null;
        }
    }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (string.IsNullOrWhiteSpace(Prompt) && (File is null || File.Length == 0))
        {
            yield return new ValidationResult(
                "Either a prompt or a file (image, PDF, or text document) must be provided.",
                [nameof(Prompt), nameof(File)]);
        }

        if (File is not null && File.Length > 0)
        {
            if (File.Length > MaxFileSizeBytes)
            {
                yield return new ValidationResult(
                    $"File size exceeds the 10 MB limit ({File.Length / (1024.0 * 1024.0):F2} MB).",
                    [nameof(File)]);
            }

            var extension = Path.GetExtension(File.FileName);
            var isExtensionSupported = !string.IsNullOrEmpty(extension) && AllowedExtensionToMimeType.ContainsKey(extension);

            string? rawContentType = null;
            try
            {
                rawContentType = File.ContentType;
            }
            catch
            {
                // FormFile without initialized headers in unit tests
            }

            var isContentTypeSupported = !string.IsNullOrEmpty(rawContentType) &&
                AllowedExtensionToMimeType.Values.Any(mime => string.Equals(mime, rawContentType, StringComparison.OrdinalIgnoreCase));

            if (!isExtensionSupported && !isContentTypeSupported)
            {
                yield return new ValidationResult(
                    $"Unsupported file format '{extension}'. Allowed formats: images (JPG, PNG, WebP), PDF (.pdf), and text (.txt, .md, .csv).",
                    [nameof(File)]);
            }
        }

        if (!SetType.TryParse(Type, out _))
        {
            yield return new ValidationResult(
                $"Invalid set type: '{Type}'. Allowed values are: 'language', 'subject'.",
                [nameof(Type)]);
        }
    }
}
