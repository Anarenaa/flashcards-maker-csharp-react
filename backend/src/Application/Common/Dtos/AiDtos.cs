using Domain.Sets;

namespace Application.Common.Dtos;

public record GeneratedSetDraftDto(
    string Name,
    string Description,
    IReadOnlyList<GeneratedFlashcardDraftDto> Flashcards);

public record GeneratedFlashcardDraftDto(
    string Term,
    string Definition);

public record GenerateSetDraftRequest(
    string? Prompt,
    SetType Type,
    string FromLang,
    string ToLang,
    int? CardsCount,
    Stream? FileStream = null,
    string? ContentType = null);
