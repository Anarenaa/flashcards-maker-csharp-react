using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Domain.Categories;
using LanguageExt;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class CategoryRepository(ApplicationDbContext context) : ICategoryRepository, ICategoryQueries
{
    async Task<Option<Category>> ICategoryRepository.GetById(CategoryId id, CancellationToken cancellationToken)
    {
        var category = await context.Categories
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        return category is null ? Option<Category>.None : Option<Category>.Some(category);
    }

    public async Task<Option<Category>> GetByName(string name, CancellationToken cancellationToken)
    {
        var category = await context.Categories
            .FirstOrDefaultAsync(c => c.Name.ToLower() == name.ToLower(), cancellationToken);

        return category is null ? Option<Category>.None : Option<Category>.Some(category);
    }

    public async Task<Category> Add(Category category, CancellationToken cancellationToken)
    {
        await context.Categories.AddAsync(category, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        return category;
    }

    public async Task<Category> Update(Category category, CancellationToken cancellationToken)
    {
        context.Categories.Update(category);
        await context.SaveChangesAsync(cancellationToken);
        return category;
    }

    public async Task<Category> Delete(Category category, CancellationToken cancellationToken)
    {
        context.Categories.Remove(category);
        await context.SaveChangesAsync(cancellationToken);
        return category;
    }

    public async Task<IReadOnlyList<CategoryDto>> GetAll(CancellationToken cancellationToken)
    {
        return await context.Categories
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .ThenBy(c => c.Id)
            .Select(c => CategoryDto.FromDomainModel(c))
            .ToListAsync(cancellationToken);
    }

    async Task<Option<CategoryDto>> ICategoryQueries.GetById(CategoryId id, CancellationToken cancellationToken)
    {
        var categoryDto = await context.Categories
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => CategoryDto.FromDomainModel(c))
            .FirstOrDefaultAsync(cancellationToken);

        return categoryDto is null ? Option<CategoryDto>.None : Option<CategoryDto>.Some(categoryDto);
    }
}
