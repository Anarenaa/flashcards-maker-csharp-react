using Application.Common.Interfaces.Repositories;
using Application.Sets.Exceptions;
using Domain.Sets;
using LanguageExt;
using MediatR;
using Unit = MediatR.Unit;

namespace Application.Sets.Commands;

public record ResetSetProgressCommand(long SetId, int? Page = null, int? PageSize = null) : IRequest<Either<SetException, Unit>>;

public class ResetSetProgressCommandHandler(
    ISetRepository setRepository,
    IFlashcardProgressRepository flashcardProgressRepository)
    : IRequestHandler<ResetSetProgressCommand, Either<SetException, Unit>>
{
    public async Task<Either<SetException, Unit>> Handle(
        ResetSetProgressCommand request,
        CancellationToken cancellationToken)
    {
        var setId = new SetId(request.SetId);
        var setOption = await setRepository.GetById(setId, cancellationToken);

        return await setOption.MatchAsync(
            _ => ResetProgressAndReturn(setId, request.Page, request.PageSize, cancellationToken),
            () => new SetNotFoundException(setId));
    }

    private async Task<Either<SetException, Unit>> ResetProgressAndReturn(
        SetId setId,
        int? page,
        int? pageSize,
        CancellationToken cancellationToken)
    {
        await flashcardProgressRepository.ResetBySetId(setId, page, pageSize, cancellationToken);
        return Unit.Value;
    }
}
