using Application.Common.Interfaces.Repositories;
using Application.Sets.Exceptions;
using Domain.Categories;
using Domain.Sets;
using LanguageExt;
using MediatR;
using Set = Domain.Sets.Set;

namespace Application.Sets.Commands;

public record RemoveCategoryFromSetCommand : IRequest<Either<SetException, Set>>
{
    public required SetId SetId { get; init; }
    public required CategoryId CategoryId { get; init; }
}

public class RemoveCategoryFromSetCommandHandler(ISetRepository setRepository)
    : IRequestHandler<RemoveCategoryFromSetCommand, Either<SetException, Set>>
{
    public async Task<Either<SetException, Set>> Handle(
        RemoveCategoryFromSetCommand request,
        CancellationToken cancellationToken)
    {
        var setOption = await setRepository.GetById(request.SetId, cancellationToken);

        return await setOption.MatchAsync(
            set => RemoveCategoryAndSave(set, request.CategoryId, cancellationToken),
            () => new SetNotFoundException(request.SetId));
    }

    private async Task<Either<SetException, Set>> RemoveCategoryAndSave(
        Set set,
        CategoryId categoryId,
        CancellationToken cancellationToken)
    {
        if (!set.HasCategory(categoryId))
        {
            return new CategoryNotInSetException(set.Id, categoryId);
        }

        try
        {
            set.RemoveCategory(categoryId);
            return await setRepository.Update(set, cancellationToken);
        }
        catch (Exception ex)
        {
            return new SetUnhandledException(set.Id, ex);
        }
    }
}
