using Application.Common.Interfaces.Repositories;
using Application.Sets.Exceptions;
using Domain.Categories;
using Domain.Sets;
using LanguageExt;
using MediatR;
using Set = Domain.Sets.Set;

namespace Application.Sets.Commands;

public record AddCategoryToSetCommand : IRequest<Either<SetException, Set>>
{
    public required SetId SetId { get; init; }
    public required CategoryId CategoryId { get; init; }
}

public class AddCategoryToSetCommandHandler(
    ISetRepository setRepository,
    ICategoryRepository categoryRepository)
    : IRequestHandler<AddCategoryToSetCommand, Either<SetException, Set>>
{
    public async Task<Either<SetException, Set>> Handle(
        AddCategoryToSetCommand request,
        CancellationToken cancellationToken)
    {
        var setOption = await setRepository.GetById(request.SetId, cancellationToken);

        return await setOption.MatchAsync(
            set => CheckCategoryAndAdd(set, request.CategoryId, cancellationToken),
            () => new SetNotFoundException(request.SetId));
    }

    private async Task<Either<SetException, Set>> CheckCategoryAndAdd(
        Set set,
        CategoryId categoryId,
        CancellationToken cancellationToken)
    {
        if (set.HasCategory(categoryId))
        {
            return new CategoryAlreadyInSetException(set.Id, categoryId);
        }

        var categoryOption = await categoryRepository.GetById(categoryId, cancellationToken);

        return await categoryOption.MatchAsync(
            _ => AddCategoryAndSave(set, categoryId, cancellationToken),
            () => new SetCategoryNotFoundException(set.Id, categoryId));
    }

    private async Task<Either<SetException, Set>> AddCategoryAndSave(
        Set set,
        CategoryId categoryId,
        CancellationToken cancellationToken)
    {
        try
        {
            set.AddCategory(categoryId);
            return await setRepository.Update(set, cancellationToken);
        }
        catch (Exception ex)
        {
            return new SetUnhandledException(set.Id, ex);
        }
    }
}
