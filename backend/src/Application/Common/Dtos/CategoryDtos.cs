using Domain.Categories;

namespace Application.Common.Dtos;

public record CategoryDto(
    long Id,
    string Name,
    DateTime CreatedAt,
    DateTime? UpdatedAt)
{
    public static CategoryDto FromDomainModel(Category category)
        => new(category.Id.Value, category.Name, category.CreatedAt, category.UpdatedAt);
}

public record CreateCategoryDto(string Name);

public record UpdateCategoryDto(string Name);
