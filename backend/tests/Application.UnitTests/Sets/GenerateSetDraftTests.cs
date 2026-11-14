using System.ComponentModel.DataAnnotations;
using Application.Common.Dtos;
using Application.Common.Errors;
using Application.Common.Interfaces.ExternalServices;
using Application.Common.Interfaces.Media;
using Application.Sets.Queries;
using Api.Dtos;
using Api.Modules.Errors;
using Domain.Sets;
using FluentAssertions;
using Infrastructure.Media;
using LanguageExt;
using Microsoft.AspNetCore.Http;
using SkiaSharp;
using Xunit;

namespace Application.UnitTests.Sets;

public class GenerateSetDraftTests
{
    [Fact]
    public async Task Handle_ShouldReturnDraft_WhenAiServiceSucceeds()
    {
        // Arrange
        var expectedDraft = new GeneratedSetDraftDto(
            "Spanish Basics",
            "Beginner vocabulary",
            new List<GeneratedFlashcardDraftDto>
            {
                new("Hola", "Hello"),
                new("Adios", "Goodbye")
            });

        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(expectedDraft));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = "Spanish greetings",
            Type = SetType.Language,
            FromLang = "es",
            ToLang = "en",
            CardsCount = 2
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsRight.Should().BeTrue();
        result.IfRight(draft =>
        {
            draft.Name.Should().Be("Spanish Basics");
            draft.Flashcards.Should().HaveCount(2);
            draft.Flashcards[0].Term.Should().Be("Hola");
        });
    }

    [Fact]
    public async Task Handle_ShouldSucceed_WhenOnlyImageProvidedWithoutPrompt()
    {
        // Arrange
        using var imageStream = new MemoryStream(new byte[] { 1, 2, 3 });
        var expectedDraft = new GeneratedSetDraftDto(
            "Extracted Set",
            "From image",
            new List<GeneratedFlashcardDraftDto> { new("Term", "Def") });

        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(expectedDraft));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = null, // No prompt!
            Type = SetType.Language,
            FromLang = "en",
            ToLang = "uk",
            FileStream = imageStream,
            ContentType = "image/png"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsRight.Should().BeTrue();
        imageService.ResizeCalled.Should().BeTrue();
        aiService.LastRequest.Should().NotBeNull();
        aiService.LastRequest!.Prompt.Should().BeNull();
    }

    [Fact]
    public async Task Handle_ShouldReturnBadRequest_WhenNeitherPromptNorImageProvided()
    {
        // Arrange
        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(new GeneratedSetDraftDto("A", "B", [])));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = null,
            FileStream = null,
            Type = SetType.Language,
            FromLang = "en",
            ToLang = "uk"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.BadRequest>();
            error.Message.Should().Contain("Either a prompt or a file must be provided.");
        });
    }

    [Fact]
    public async Task Handle_ShouldReturnError_WhenAiServiceHitsRateLimit()
    {
        // Arrange
        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Left(new AiError.RateLimitExceeded()));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = "Biology",
            Type = SetType.Subject,
            FromLang = "en",
            ToLang = "en"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.RateLimitExceeded>();
            error.Message.Should().Contain("rate limit");
        });
    }

    [Fact]
    public async Task Handle_ShouldResizeImage_WhenImageStreamProvided()
    {
        // Arrange
        using var originalStream = new MemoryStream(new byte[] { 1, 2, 3 });

        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(new GeneratedSetDraftDto("A", "B", [])));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = "Vocabulary from image",
            Type = SetType.Language,
            FromLang = "en",
            ToLang = "uk",
            FileStream = originalStream,
            ContentType = "image/jpeg"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsRight.Should().BeTrue();
        imageService.ResizeCalled.Should().BeTrue();
    }

    [Fact]
    public async Task ImageProcessingService_ShouldDownscaleLargeImages()
    {
        // Arrange
        using var bitmap = new SKBitmap(2000, 1500);
        using var image = SKImage.FromBitmap(bitmap);
        using var encoded = image.Encode(SKEncodedImageFormat.Jpeg, 80);

        var input = new MemoryStream();
        encoded.SaveTo(input);

        var service = new ImageProcessingService();

        // Act
        var output = await service.ResizeImageAsync(input, maxDimension: 1024);

        // Assert
        using var resultBitmap = SKBitmap.Decode(output);
        resultBitmap.Should().NotBeNull();
        resultBitmap.Width.Should().BeLessThanOrEqualTo(1024);
        resultBitmap.Height.Should().BeLessThanOrEqualTo(1024);
    }

    [Fact]
    public void GenerateSetDraftApiRequest_ShouldFailValidation_WhenNeitherPromptNorFileProvided()
    {
        // Arrange
        var request = new GenerateSetDraftApiRequest
        {
            Prompt = null,
            File = null,
            Type = "language",
            FromLang = "en",
            ToLang = "uk"
        };

        // Act
        var validationResults = request.Validate(new ValidationContext(request)).ToList();

        // Assert
        validationResults.Should().ContainSingle();
        validationResults[0].ErrorMessage.Should().Contain("Either a prompt or a file");
    }

    [Fact]
    public async Task Handle_ShouldPassPdfDirectlyWithoutResizing_WhenPdfFileProvided()
    {
        // Arrange
        using var pdfStream = new MemoryStream(new byte[] { 37, 80, 68, 70 }); // %PDF
        var expectedDraft = new GeneratedSetDraftDto(
            "PDF Lecture",
            "Extracted",
            [new GeneratedFlashcardDraftDto("Term", "Definition")]);

        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(expectedDraft));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = "Key terms from lecture",
            Type = SetType.Subject,
            FromLang = "en",
            ToLang = "en",
            FileStream = pdfStream,
            ContentType = "application/pdf"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsRight.Should().BeTrue();
        imageService.ResizeCalled.Should().BeFalse();
        aiService.LastRequest.Should().NotBeNull();
        aiService.LastRequest!.ContentType.Should().Be("application/pdf");
    }

    [Fact]
    public async Task Handle_ShouldReturnBadRequest_WhenFileExceeds10Mb()
    {
        // Arrange
        var fakeBigStream = new MemoryStream();
        fakeBigStream.SetLength(11 * 1024 * 1024); // 11 MB

        var aiService = new FakeAiService(Either<AiError, GeneratedSetDraftDto>.Right(new GeneratedSetDraftDto("A", "B", [])));
        var imageService = new FakeImageProcessingService();
        var handler = new GenerateSetDraftQueryHandler(aiService, imageService);

        var query = new GenerateSetDraftQuery
        {
            Prompt = "Test",
            Type = SetType.Language,
            FromLang = "en",
            ToLang = "uk",
            FileStream = fakeBigStream,
            ContentType = "application/pdf"
        };

        // Act
        var result = await handler.Handle(query, CancellationToken.None);

        // Assert
        result.IsLeft.Should().BeTrue();
        result.IfLeft(error =>
        {
            error.Should().BeOfType<AiError.BadRequest>();
            error.Message.Should().Contain("File size exceeds the 10 MB limit.");
        });
    }

    [Fact]
    public void GenerateSetDraftApiRequest_ShouldFailValidation_WhenFileExceeds10Mb()
    {
        // Arrange
        var mockFile = new FormFile(new MemoryStream(new byte[100]), 0, 11 * 1024 * 1024, "File", "lecture.pdf")
        {
            Headers = new HeaderDictionary()
        };
        var request = new GenerateSetDraftApiRequest
        {
            Prompt = "Some prompt",
            File = mockFile,
            Type = "language",
            FromLang = "en",
            ToLang = "uk"
        };

        // Act
        var validationResults = request.Validate(new ValidationContext(request)).ToList();

        // Assert
        validationResults.Should().Contain(v => v.ErrorMessage!.Contains("File size exceeds the 10 MB limit"));
    }

    [Fact]
    public void GenerateSetDraftApiRequest_ShouldFailValidation_WhenUnsupportedExtensionProvided()
    {
        // Arrange
        var mockFile = new FormFile(new MemoryStream(new byte[100]), 0, 100, "File", "virus.exe")
        {
            Headers = new HeaderDictionary(),
            ContentType = "application/octet-stream"
        };
        var request = new GenerateSetDraftApiRequest
        {
            Prompt = "Some prompt",
            File = mockFile,
            Type = "language",
            FromLang = "en",
            ToLang = "uk"
        };

        // Act
        var validationResults = request.Validate(new ValidationContext(request)).ToList();

        // Assert
        validationResults.Should().Contain(v => v.ErrorMessage!.Contains("Unsupported file format '.exe'"));
    }

    [Fact]
    public void GenerateSetDraftApiRequest_ShouldResolveContentTypeCorrectly_ForPdfAndMarkdown()
    {
        // Arrange
        var pdfFile = new FormFile(new MemoryStream(new byte[10]), 0, 10, "File", "notes.pdf");
        var mdFile = new FormFile(new MemoryStream(new byte[10]), 0, 10, "File", "words.md");

        var pdfRequest = new GenerateSetDraftApiRequest
        {
            File = pdfFile,
            Type = "language",
            FromLang = "en",
            ToLang = "uk"
        };

        var mdRequest = new GenerateSetDraftApiRequest
        {
            File = mdFile,
            Type = "language",
            FromLang = "en",
            ToLang = "uk"
        };

        // Act & Assert
        pdfRequest.ResolveContentType().Should().Be("application/pdf");
        mdRequest.ResolveContentType().Should().Be("text/markdown");
    }

    [Fact]
    public void GenerateSetDraftApiRequest_ShouldFailValidation_WhenInvalidTypeProvided()
    {
        // Arrange
        var request = new GenerateSetDraftApiRequest
        {
            Prompt = "Some prompt",
            Type = "invalid_type",
            FromLang = "en",
            ToLang = "uk"
        };

        // Act
        var validationResults = request.Validate(new ValidationContext(request)).ToList();

        // Assert
        validationResults.Should().ContainSingle();
        validationResults[0].ErrorMessage.Should().Contain("Invalid set type: 'invalid_type'");
    }

    [Theory]
    [InlineData(typeof(AiError.RateLimitExceeded), StatusCodes.Status429TooManyRequests)]
    [InlineData(typeof(AiError.ServiceUnavailable), StatusCodes.Status503ServiceUnavailable)]
    [InlineData(typeof(AiError.InvalidResponse), StatusCodes.Status502BadGateway)]
    [InlineData(typeof(AiError.BadRequest), StatusCodes.Status400BadRequest)]
    public void AiErrorFactory_ShouldMapStatusCodesCorrectly(Type errorType, int expectedStatusCode)
    {
        // Arrange
        var error = (AiError)Activator.CreateInstance(errorType, "Test error")!;

        // Act
        var result = error.ToObjectResult();

        // Assert
        result.StatusCode.Should().Be(expectedStatusCode);
    }

    private class FakeAiService(Either<AiError, GeneratedSetDraftDto> response) : IAiService
    {
        public GenerateSetDraftRequest? LastRequest { get; private set; }

        public Task<Either<AiError, GeneratedSetDraftDto>> GenerateSetDraftAsync(
            GenerateSetDraftRequest request,
            CancellationToken cancellationToken = default)
        {
            LastRequest = request;
            return Task.FromResult(response);
        }
    }

    private class FakeImageProcessingService : IImageProcessingService
    {
        public bool ResizeCalled { get; private set; }

        public Task<Stream> ResizeImageAsync(
            Stream imageStream,
            int maxDimension = 1024,
            CancellationToken cancellationToken = default)
        {
            ResizeCalled = true;
            return Task.FromResult<Stream>(new MemoryStream(new byte[] { 9, 9, 9 }));
        }
    }
}
