using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Domain.Flashcards;
using Domain.Practice;
using Domain.Sets;
using LanguageExt;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence.Repositories;

public class FlashcardProgressRepository(ApplicationDbContext context) : IFlashcardProgressRepository, IFlashcardProgressQueries
{
    public async Task<Option<FlashcardProgress>> GetByFlashcardId(
        FlashcardId flashcardId,
        CancellationToken cancellationToken)
    {
        var progress = await context.FlashcardProgresses
            .FirstOrDefaultAsync(cp => cp.FlashcardId == flashcardId, cancellationToken);

        return progress is null ? Option<FlashcardProgress>.None : Option<FlashcardProgress>.Some(progress);
    }

    public async Task<IReadOnlyList<FlashcardProgress>> GetByFlashcardIds(
        IReadOnlyList<FlashcardId> flashcardIds,
        CancellationToken cancellationToken)
    {
        return await context.FlashcardProgresses
            .Where(cp => flashcardIds.Contains(cp.FlashcardId))
            .ToListAsync(cancellationToken);
    }

    public async Task Add(
        FlashcardProgress progress,
        CancellationToken cancellationToken)
    {
        await context.FlashcardProgresses.AddAsync(progress, cancellationToken);
    }

    public async Task ResetBySetId(
        SetId setId,
        int? pageNumber,
        int? pageSize,
        CancellationToken cancellationToken)
    {
        var cardsQuery = context.Flashcards
            .AsNoTracking()
            .Where(f => f.SetId == setId)
            .OrderBy(f => f.Id);

        IQueryable<FlashcardId> targetCardIdsQuery;

        if (pageNumber.HasValue && pageSize.HasValue && pageNumber.Value > 0 && pageSize.Value > 0)
        {
            targetCardIdsQuery = cardsQuery
                .Skip((pageNumber.Value - 1) * pageSize.Value)
                .Take(pageSize.Value)
                .Select(f => f.Id);
        }
        else
        {
            targetCardIdsQuery = cardsQuery.Select(f => f.Id);
        }

        var targetCardIds = await targetCardIdsQuery.ToListAsync(cancellationToken);
        if (targetCardIds.Count == 0) return;

        await context.FlashcardProgresses
            .Where(cp => targetCardIds.Contains(cp.FlashcardId))
            .ExecuteUpdateAsync(s => s
                .SetProperty(p => p.Progress, 0.0f)
                .SetProperty(p => p.LastReviewedAt, (DateTime?)null),
                cancellationToken);
    }

    public async Task<Dictionary<FlashcardId, List<string>>> GetBatchDistractors(
        SetId setId,
        IReadOnlyList<FlashcardId> cardIds,
        int count,
        bool isReversed,
        CancellationToken cancellationToken)
    {
        var result = new Dictionary<FlashcardId, List<string>>();

        var allCards = await context.Flashcards
            .AsNoTracking()
            .Where(c => c.SetId == setId)
            .Select(c => new { c.Id, Value = isReversed ? c.Term : c.Definition })
            .ToListAsync(cancellationToken);

        var rnd = new Random();
        foreach (var excludeCardId in cardIds)
        {
            result[excludeCardId] = allCards
                .Where(d => d.Id != excludeCardId)
                .OrderBy(_ => rnd.Next())
                .Take(count)
                .Select(d => d.Value)
                .ToList();
        }

        return result;
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken)
    {
        await context.SaveChangesAsync(cancellationToken);
    }
}
