using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Application.Common.Models;
using Domain.Flashcards;
using Domain.Sets;
using LanguageExt;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class FlashcardRepository(ApplicationDbContext context) : IFlashcardQueries, IFlashcardRepository
{
    public async Task<PagedResult<FlashcardDto>> GetAllPaged(
        int pageNumber,
        int? pageSize,
        SetId? setId = null,
        CancellationToken cancellationToken = default)
    {
        var query = context.Flashcards
            .AsNoTracking()
            .Include(f => f.Progress)
            .AsQueryable();
        
        if (setId is not null && setId.Value > 0)
        {
            query = query.Where(x => x.SetId == setId);
        }
        
        var totalCount = await query.CountAsync(cancellationToken);

        var pagedQuery = query.OrderBy(x => x.CreatedAt);

        List<Flashcard> items;
        int effectivePageNumber;
        int effectivePageSize;

        if (!pageSize.HasValue || pageSize.Value <= 0)
        {
            items = await pagedQuery.ToListAsync(cancellationToken);
            effectivePageNumber = 1;
            effectivePageSize = totalCount;
        }
        else
        {
            items = await pagedQuery
                .Skip((pageNumber - 1) * pageSize.Value)
                .Take(pageSize.Value)
                .ToListAsync(cancellationToken);
            effectivePageNumber = pageNumber;
            effectivePageSize = pageSize.Value;
        }

        var dtos = items.Select(f => new FlashcardDto(
            f.Id.Value,
            f.Term,
            f.Definition,
            f.SetId.Value,
            f.Progress?.Progress ?? 0.0f,
            f.CreatedAt,
            f.UpdatedAt)).ToList();

        return new PagedResult<FlashcardDto>(
            dtos, 
            totalCount, 
            effectivePageNumber, 
            effectivePageSize);
    }

    public async Task<Option<FlashcardDto>> GetById(FlashcardId id, CancellationToken cancellationToken)
    {
        var entity = await context.Flashcards
            .AsNoTracking()
            .Include(f => f.Progress)
            .FirstOrDefaultAsync(f => f.Id == id, cancellationToken);

        if (entity is null)
        {
            return Option<FlashcardDto>.None;
        }

        var dto = new FlashcardDto(
            entity.Id.Value,
            entity.Term,
            entity.Definition,
            entity.SetId.Value,
            entity.Progress?.Progress ?? 0.0f,
            entity.CreatedAt,
            entity.UpdatedAt);

        return Option<FlashcardDto>.Some(dto);
    }

    async Task<Option<Flashcard>> IFlashcardRepository.GetById(FlashcardId id, CancellationToken cancellationToken)
    {
        var entity = await context.Flashcards
            .AsNoTracking()
            .FirstOrDefaultAsync(x => x.Id == id, cancellationToken);

        return entity ?? Option<Flashcard>.None;
    }

    public async Task<Flashcard> Add(Flashcard flashcard, CancellationToken cancellationToken)
    {
        await context.Flashcards.AddAsync(flashcard, cancellationToken);
        await context.SaveChangesAsync(cancellationToken);
        return flashcard;
    }

    public async Task<Flashcard> Update(Flashcard flashcard, CancellationToken cancellationToken)
    {
        context.Flashcards.Update(flashcard);
        await context.SaveChangesAsync(cancellationToken);
        return flashcard;
    }

    public async Task Delete(Flashcard flashcard, CancellationToken cancellationToken)
    {
        context.Flashcards.Remove(flashcard);
        await context.SaveChangesAsync(cancellationToken);
    }
}