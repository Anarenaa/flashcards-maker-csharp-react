using Application.Categories.Exceptions;
using Application.Common.Interfaces.Repositories;
using Domain.Categories;
using LanguageExt;
using MediatR;

namespace Application.Categories.Commands;

public record CreateCategoryCommand : IRequest<Either<CategoryException, Category>>
{
    public required string Name { get; init; }
}

public class CreateCategoryCommandHandler(ICategoryRepository categoryRepository)
    : IRequestHandler<CreateCategoryCommand, Either<CategoryException, Category>>
{
    public async Task<Either<CategoryException, Category>> Handle(
        CreateCategoryCommand request,
        CancellationToken cancellationToken)
    {
        var trimmedName = request.Name.Trim();
        var existing = await categoryRepository.GetByName(trimmedName, cancellationToken);

        return await existing.MatchAsync(
            _ => new CategoryAlreadyExistsException(trimmedName),
            () => CreateEntity(trimmedName, cancellationToken));
    }

    private async Task<Either<CategoryException, Category>> CreateEntity(
        string name,
        CancellationToken cancellationToken)
    {
        try
        {
            var category = Category.New(name);
            return await categoryRepository.Add(category, cancellationToken);
        }
        catch (Exception ex)
        {
            return new CategoryUnhandledException(CategoryId.Empty(), ex);
        }
    }
}
