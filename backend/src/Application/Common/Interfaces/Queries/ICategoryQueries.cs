using Application.Common.Dtos;
using Domain.Categories;
using LanguageExt;

namespace Application.Common.Interfaces.Queries;

public interface ICategoryQueries
{
    Task<IReadOnlyList<CategoryDto>> GetAll(CancellationToken cancellationToken);
    Task<Option<CategoryDto>> GetById(CategoryId id, CancellationToken cancellationToken);
}
