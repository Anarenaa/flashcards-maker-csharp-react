using Application.Common.Dtos;
using Application.Common.Errors;
using LanguageExt;

namespace Application.Common.Interfaces.ExternalServices;

public interface IAiService
{
    Task<Either<AiError, GeneratedSetDraftDto>> GenerateSetDraftAsync(
        GenerateSetDraftRequest request,
        CancellationToken cancellationToken = default);
}
