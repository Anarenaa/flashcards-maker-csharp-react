using Domain.Sets;

namespace Application.Common.Dtos;

public record SetDto(
    long Id,
    string Name,
    string? Description,
    SetType Type,
    string FromLang,
    string ToLang,
    bool IsPublic,
    bool IsGenerated,
    int FlashcardsCount,
    float OverallProgress,
    DateTime CreatedAt,
    DateTime? UpdatedAt,
    IReadOnlyList<CategoryDto> Categories)
{
    public static SetDto FromDomainModel(Set set, int flashcardsCount = 0, float overallProgress = 0.0f)
    {
        var categories = set.SetCategories
            .Where(sc => sc.Category is not null)
            .Select(sc => CategoryDto.FromDomainModel(sc.Category!))
            .ToList();

        return new SetDto(
            set.Id.Value,
            set.Name,
            set.Description,
            set.Type,
            set.FromLang,
            set.ToLang,
            set.IsPublic,
            set.IsGenerated,
            flashcardsCount,
            overallProgress,
            set.CreatedAt,
            set.UpdatedAt,
            categories);
    }
}

public record CreateSetDto(
    string Name,
    string? Description,
    SetType Type,
    string FromLang,
    string ToLang,
    bool IsPublic);

public record CreateFlashcardDraftDto(
    string Term,
    string Definition);

public record CreateSetFromDraftDto(
    string Name,
    string? Description,
    SetType Type,
    string FromLang,
    string ToLang,
    bool IsPublic,
    IReadOnlyList<CreateFlashcardDraftDto> Flashcards);

public record UpdateSetDto(
    string Name,
    string? Description,
    SetType Type,
    string FromLang,
    string ToLang,
    bool IsPublic);
