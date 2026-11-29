using Application.Common.Dtos;
using Application.Common.Interfaces.Repositories;
using Application.Practice.Exceptions;
using Domain.Flashcards;
using Domain.Practice;
using LanguageExt;
using MediatR;

namespace Application.Practice.Commands;

public record SavePracticeResultsCommand(IReadOnlyList<PracticeResultDto> Results) : IRequest<Either<PracticeException, SavePracticeResultsResponseDto>>;

public class SavePracticeResultsCommandHandler(IFlashcardProgressRepository flashcardProgressRepository)
    : IRequestHandler<SavePracticeResultsCommand, Either<PracticeException, SavePracticeResultsResponseDto>>
{
    public async Task<Either<PracticeException, SavePracticeResultsResponseDto>> Handle(
        SavePracticeResultsCommand request,
        CancellationToken cancellationToken)
    {
        if (request.Results.Count == 0)
        {
            return new SavePracticeResultsResponseDto([]);
        }

        var now = DateTime.UtcNow;
        var incorrectCards = new List<long>();
        var cardIds = request.Results.Select(r => new FlashcardId(r.FlashcardId)).Distinct().ToList();

        var existingEntities = await flashcardProgressRepository.GetByFlashcardIds(cardIds, cancellationToken);
        var progressMap = existingEntities.ToDictionary(p => p.FlashcardId, p => p);

        // Pre-validate that each card has enough progress to participate in the reported activity
        foreach (var result in request.Results)
        {
            var cardId = new FlashcardId(result.FlashcardId);
            var currentProgress = progressMap.TryGetValue(cardId, out var existing) ? existing.Progress : 0.0f;
            var requiredProgress = FlashcardProgress.GetRequiredProgress(result.ReviewType);

            if (currentProgress < requiredProgress)
            {
                return new PracticeCardModeLockedException(cardId, result.ReviewType, currentProgress, requiredProgress);
            }
        }

        foreach (var result in request.Results)
        {
            var cardId = new FlashcardId(result.FlashcardId);

            if (!progressMap.TryGetValue(cardId, out var cardProgress))
            {
                cardProgress = FlashcardProgress.Create(cardId);
                progressMap[cardId] = cardProgress;
                await flashcardProgressRepository.Add(cardProgress, cancellationToken);
            }

            if (!result.IsCorrect)
                incorrectCards.Add(result.FlashcardId);

            cardProgress.ApplyPracticeResult(result.ReviewType, result.IsCorrect, now);
        }

        await flashcardProgressRepository.SaveChangesAsync(cancellationToken);

        return new SavePracticeResultsResponseDto(incorrectCards);
    }
}
