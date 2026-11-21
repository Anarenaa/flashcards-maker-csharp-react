using Application.Categories.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Categories;
using LanguageExt;
using MediatR;

namespace Application.Categories.Commands;

public record UpdateCategoryCommand : IRequest<Either<CategoryException, Category>>
{
    public required CategoryId CategoryId { get; init; }
    public required string Name { get; init; }
}

public class UpdateCategoryCommandHandler(ICategoryRepository categoryRepository)
    : IRequestHandler<UpdateCategoryCommand, Either<CategoryException, Category>>
{
    public async Task<Either<CategoryException, Category>> Handle(
        UpdateCategoryCommand request,
        CancellationToken cancellationToken)
    {
        var categoryOption = await categoryRepository.GetById(request.CategoryId, cancellationToken);

        return await categoryOption.MatchAsync(
            category => CheckNameAndSave(category, request, cancellationToken),
            () => new CategoryNotFoundException(request.CategoryId));
    }

    private async Task<Either<CategoryException, Category>> CheckNameAndSave(
        Category category,
        UpdateCategoryCommand request,
        CancellationToken cancellationToken)
    {
        var trimmedName = request.Name.Trim();
        var existingWithName = await categoryRepository.GetByName(trimmedName, cancellationToken);

        var nameTakenByOther = existingWithName.Match(
            c => c.Id != category.Id,
            () => false);

        if (nameTakenByOther)
        {
            return new CategoryAlreadyExistsException(trimmedName);
        }

        try
        {
            category.UpdateName(trimmedName);
            return await categoryRepository.Update(category, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CategoryUnhandledException(category.Id, ex);
        }
    }
}
