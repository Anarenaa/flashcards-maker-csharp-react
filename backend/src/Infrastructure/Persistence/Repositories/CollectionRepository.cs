using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Domain.Collections;
using LanguageExt;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class CollectionRepository(ApplicationDbContext context) : ICollectionRepository, ICollectionQueries
{
    async Task<Option<Collection>> ICollectionRepository.GetById(CollectionId id, CancellationToken cancellationToken)
    {
        var collection = await context.Collections
            // CollectionSets is required for domain aggregate operations (AddSet, RemoveSet, HasSet)
            // and for EF change tracker to properly handle link additions and removals.
            .Include(c => c.CollectionSets)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

        return collection is null ? Option<Collection>.None : Option<Collection>.Some(collection);
    }

    public async Task<Option<Collection>> GetByName(string name, CancellationToken cancellationToken)
    {
        var collection = await context.Collections
            .FirstOrDefaultAsync(c => c.Name.ToLower() == name.ToLower(), cancellationToken);

        return collection is null ? Option<Collection>.None : Option<Collection>.Some(collection);
    }

    public async Task<Collection> Add(Collection collection, CancellationToken cancellationToken)
    {
        await context.Collections.AddAsync(collection, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        return collection;
    }

    public async Task<Collection> Update(Collection collection, CancellationToken cancellationToken)
    {
        context.Collections.Update(collection);
        await context.SaveChangesAsync(cancellationToken);
        return collection;
    }

    public async Task<Collection> Delete(Collection collection, CancellationToken cancellationToken)
    {
        context.Collections.Remove(collection);
        await context.SaveChangesAsync(cancellationToken);
        return collection;
    }

    public async Task<IReadOnlyList<CollectionDto>> GetAll(CancellationToken cancellationToken)
    {
        return await context.Collections
            .AsNoTracking()
            .OrderByDescending(c => c.CreatedAt)
            .ThenByDescending(c => c.Id)
            .Select(c => new CollectionDto(
                c.Id.Value,
                c.Name,
                c.Description,
                c.CollectionSets.Count,
                c.CreatedAt,
                c.UpdatedAt))
            .ToListAsync(cancellationToken);
    }

    async Task<Option<CollectionDto>> ICollectionQueries.GetById(CollectionId id, CancellationToken cancellationToken)
    {
        var collection = await context.Collections
            .AsNoTracking()
            .Where(c => c.Id == id)
            .Select(c => new CollectionDto(
                c.Id.Value,
                c.Name,
                c.Description,
                c.CollectionSets.Count,
                c.CreatedAt,
                c.UpdatedAt))
            .FirstOrDefaultAsync(cancellationToken);

        return collection is null ? Option<CollectionDto>.None : Option<CollectionDto>.Some(collection);
    }
}
