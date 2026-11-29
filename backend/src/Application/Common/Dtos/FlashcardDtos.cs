using Domain.Flashcards;

namespace Application.Common.Dtos;

public record FlashcardDto(
    long Id,
    string Term,
    string Definition,
    long SetId,
    float Progress,
    DateTime CreatedAt,
    DateTime? UpdatedAt)
{
    public static FlashcardDto FromDomainModel(Flashcard flashcard, float progress = 0.0f)
        => new(
            flashcard.Id.Value,
            flashcard.Term,
            flashcard.Definition,
            flashcard.SetId.Value,
            progress,
            flashcard.CreatedAt,
            flashcard.UpdatedAt);
}

public record CreateFlashcardDto(
    string Term,
    string Definition,
    long SetId);

public record UpdateFlashcardDto(
    string Term,
    string Definition);
