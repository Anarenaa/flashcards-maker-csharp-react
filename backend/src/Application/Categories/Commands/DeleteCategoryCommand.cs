using Application.Categories.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Categories;
using LanguageExt;
using MediatR;

namespace Application.Categories.Commands;

public record DeleteCategoryCommand : IRequest<Either<CategoryException, Category>>
{
    public required CategoryId CategoryId { get; init; }
}

public class DeleteCategoryCommandHandler(ICategoryRepository categoryRepository)
    : IRequestHandler<DeleteCategoryCommand, Either<CategoryException, Category>>
{
    public async Task<Either<CategoryException, Category>> Handle(
        DeleteCategoryCommand request,
        CancellationToken cancellationToken)
    {
        var categoryOption = await categoryRepository.GetById(request.CategoryId, cancellationToken);

        return await categoryOption.MatchAsync(
            category => DeleteEntity(category, cancellationToken),
            () => new CategoryNotFoundException(request.CategoryId));
    }

    private async Task<Either<CategoryException, Category>> DeleteEntity(
        Category category,
        CancellationToken cancellationToken)
    {
        try
        {
            return await categoryRepository.Delete(category, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CategoryUnhandledException(category.Id, ex);
        }
    }
}
