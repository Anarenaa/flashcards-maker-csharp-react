using Application.Common.Dtos;
using Application.Common.Errors;
using Application.Common.Interfaces.ExternalServices;
using Application.Common.Interfaces.Media;
using Domain.Sets;
using LanguageExt;
using MediatR;

namespace Application.Sets.Queries;

public record GenerateSetDraftQuery : IRequest<Either<AiError, GeneratedSetDraftDto>>
{
    public string? Prompt { get; init; }
    public required SetType Type { get; init; }
    public required string FromLang { get; init; }
    public required string ToLang { get; init; }
    public int? CardsCount { get; init; }
    public Stream? FileStream { get; init; }
    public string? ContentType { get; init; }
}

public class GenerateSetDraftQueryHandler(
    IAiService aiService,
    IImageProcessingService imageProcessingService)
    : IRequestHandler<GenerateSetDraftQuery, Either<AiError, GeneratedSetDraftDto>>
{
    public async Task<Either<AiError, GeneratedSetDraftDto>> Handle(
        GenerateSetDraftQuery query,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(query.Prompt) && (query.FileStream is null || query.FileStream.Length == 0))
        {
            return new AiError.BadRequest("Either a prompt or a file must be provided.");
        }

        if (query.FileStream is not null && query.FileStream.Length > 10 * 1024 * 1024)
        {
            return new AiError.BadRequest("File size exceeds the 10 MB limit.");
        }

        Stream? processedStream = null;

        if (query.FileStream is not null && query.FileStream.Length > 0)
        {
            if (query.ContentType?.StartsWith("image/", StringComparison.OrdinalIgnoreCase) == true)
            {
                processedStream = await imageProcessingService.ResizeImageAsync(
                    query.FileStream,
                    maxDimension: 1024,
                    cancellationToken);
            }
            else
            {
                processedStream = query.FileStream;
            }
        }

        var request = new GenerateSetDraftRequest(
            query.Prompt,
            query.Type,
            query.FromLang,
            query.ToLang,
            query.CardsCount,
            processedStream,
            query.ContentType);

        return await aiService.GenerateSetDraftAsync(request, cancellationToken);
    }
}
