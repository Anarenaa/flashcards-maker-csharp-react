using Domain.Flashcards;
using Domain.Sets;
using LanguageExt;

namespace Application.Common.Interfaces.Queries;

public interface IFlashcardProgressQueries
{
    Task<Dictionary<FlashcardId, List<string>>> GetBatchDistractors(
        SetId setId,
        IReadOnlyList<FlashcardId> cardIds,
        int count,
        bool isReversed,
        CancellationToken cancellationToken);
}
