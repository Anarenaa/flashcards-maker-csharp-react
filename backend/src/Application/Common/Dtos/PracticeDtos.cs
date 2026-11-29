using Domain.Practice;

namespace Application.Common.Dtos;

// Input / Request DTOs
public record PracticeResultDto(
    long FlashcardId,
    bool IsCorrect,
    PracticeActivityType ReviewType);

// Output / Response DTOs
public record PracticeLimitsDto(
    float ReviewLimit,
    float QuizLimit,
    float MatchingLimit,
    float WritingLimit);

public record SavePracticeResultsResponseDto(
    List<long> IncorrectFlashcardIds);

public record FlashcardPracticeDto(
    long Id,
    string Term,
    string Definition,
    string? FromLang,
    string? ToLang,
    PracticeActivityType CardActivityType,
    List<string>? Options);

public record PracticeSessionDto(
    PracticeActivityType SelectedActivity,
    List<FlashcardPracticeDto> Flashcards);
