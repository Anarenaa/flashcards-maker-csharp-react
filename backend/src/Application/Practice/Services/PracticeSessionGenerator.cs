using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Domain.Flashcards;
using Domain.Practice;
using Domain.Sets;

namespace Application.Practice.Services;

public interface IPracticeSessionGenerator
{
    PracticeActivityType DetermineMode(float minProgress);

    Task<List<FlashcardPracticeDto>> BuildCards(
        SetId setId,
        IReadOnlyList<FlashcardDto> flashcards,
        PracticeActivityType mode,
        string fromLang,
        string toLang,
        bool isReversed,
        CancellationToken cancellationToken);
}

public class PracticeSessionGenerator(IFlashcardProgressQueries flashcardProgressQueries) : IPracticeSessionGenerator
{
    private static readonly Random Rnd = new();

    public PracticeActivityType DetermineMode(float minProgress) => minProgress switch
    {
        < 0.10f => PracticeActivityType.Review,
        < 0.30f => PracticeActivityType.Quiz,
        < 0.50f => PracticeActivityType.Matching,
        < 0.90f => PracticeActivityType.Writing,
        _ => PracticeActivityType.Mixed
    };

    public async Task<List<FlashcardPracticeDto>> BuildCards(
        SetId setId,
        IReadOnlyList<FlashcardDto> flashcards,
        PracticeActivityType mode,
        string fromLang,
        string toLang,
        bool isReversed,
        CancellationToken cancellationToken)
    {
        return mode == PracticeActivityType.Mixed
            ? await BuildMixedCards(setId, flashcards, fromLang, toLang, isReversed, cancellationToken)
            : await BuildUniformCards(setId, flashcards, mode, fromLang, toLang, isReversed, cancellationToken);
    }

    private async Task<List<FlashcardPracticeDto>> BuildUniformCards(
        SetId setId,
        IReadOnlyList<FlashcardDto> flashcards,
        PracticeActivityType mode,
        string fromLang,
        string toLang,
        bool isReversed,
        CancellationToken cancellationToken)
    {
        var needsDistractors = mode == PracticeActivityType.Quiz;
        Dictionary<FlashcardId, List<string>>? distractorsMap = null;

        if (needsDistractors)
        {
            var cardIds = flashcards.Select(f => new FlashcardId(f.Id)).ToList();
            distractorsMap = await flashcardProgressQueries.GetBatchDistractors(setId, cardIds, 3, isReversed, cancellationToken);
        }

        var effectiveFromLang = isReversed ? toLang : fromLang;
        var effectiveToLang = isReversed ? fromLang : toLang;

        return flashcards.Select(f =>
        {
            var cardId = new FlashcardId(f.Id);
            var term = isReversed ? f.Definition : f.Term;
            var definition = isReversed ? f.Term : f.Definition;
            List<string>? options = null;

            if (needsDistractors && distractorsMap != null && distractorsMap.TryGetValue(cardId, out var distractors))
            {
                options = BuildOptions(distractors, definition);
            }

            return new FlashcardPracticeDto(
                Id: f.Id,
                Term: term,
                Definition: definition,
                FromLang: effectiveFromLang,
                ToLang: effectiveToLang,
                CardActivityType: mode,
                Options: options);
        }).ToList();
    }

    private async Task<List<FlashcardPracticeDto>> BuildMixedCards(
        SetId setId,
        IReadOnlyList<FlashcardDto> flashcards,
        string fromLang,
        string toLang,
        bool isReversed,
        CancellationToken cancellationToken)
    {
        // Shuffle flashcards and partition roughly in half into Quiz and Writing
        var shuffled = flashcards.OrderBy(_ => Rnd.Next()).ToList();
        var half = shuffled.Count / 2;

        var quizCards = shuffled.Take(half).ToList();
        var writingCards = shuffled.Skip(half).ToList();

        var quizResult = await BuildUniformCards(setId, quizCards, PracticeActivityType.Quiz, fromLang, toLang, isReversed, cancellationToken);
        var writingResult = await BuildUniformCards(setId, writingCards, PracticeActivityType.Writing, fromLang, toLang, isReversed, cancellationToken);

        // Combine and shuffle order
        return quizResult.Concat(writingResult).OrderBy(_ => Rnd.Next()).ToList();
    }

    private static List<string> BuildOptions(List<string> distractors, string correctAnswer)
    {
        var list = new List<string>(distractors) { correctAnswer };
        return list.OrderBy(_ => Rnd.Next()).ToList();
    }
}
