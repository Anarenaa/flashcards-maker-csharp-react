using Domain.Flashcards;
using Domain.Practice;
using Domain.Sets;
using LanguageExt;

namespace Application.Common.Interfaces.Repositories;

public interface IFlashcardProgressRepository
{
    Task<Option<FlashcardProgress>> GetByFlashcardId(
        FlashcardId flashcardId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<FlashcardProgress>> GetByFlashcardIds(
        IReadOnlyList<FlashcardId> flashcardIds,
        CancellationToken cancellationToken);

    Task Add(
        FlashcardProgress progress,
        CancellationToken cancellationToken);

    Task ResetBySetId(
        SetId setId,
        int? pageNumber,
        int? pageSize,
        CancellationToken cancellationToken);

    Task SaveChangesAsync(
        CancellationToken cancellationToken);
}
