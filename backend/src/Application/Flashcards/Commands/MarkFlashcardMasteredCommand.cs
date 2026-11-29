using Application.Common.Dtos;
using Application.Common.Interfaces.Repositories;
using Application.Flashcards.Exceptions;
using Domain.Flashcards;
using Domain.Practice;
using LanguageExt;
using MediatR;

namespace Application.Flashcards.Commands;

public record MarkFlashcardMasteredCommand(long FlashcardId) : IRequest<Either<FlashcardException, FlashcardDto>>;

public class MarkFlashcardMasteredCommandHandler(
    IFlashcardRepository flashcardRepository,
    IFlashcardProgressRepository flashcardProgressRepository)
    : IRequestHandler<MarkFlashcardMasteredCommand, Either<FlashcardException, FlashcardDto>>
{
    public async Task<Either<FlashcardException, FlashcardDto>> Handle(
        MarkFlashcardMasteredCommand request,
        CancellationToken cancellationToken)
    {
        var cardId = new FlashcardId(request.FlashcardId);
        var cardOption = await flashcardRepository.GetById(cardId, cancellationToken);

        return await cardOption.MatchAsync(
            flashcard => MarkMasteredAndReturn(flashcard, cancellationToken),
            () => new FlashcardNotFoundException(cardId));
    }

    private async Task<Either<FlashcardException, FlashcardDto>> MarkMasteredAndReturn(
        Flashcard flashcard,
        CancellationToken cancellationToken)
    {
        var progressOption = await flashcardProgressRepository.GetByFlashcardId(flashcard.Id, cancellationToken);

        var cardProgress = progressOption.Match(
            existing => existing,
            () => FlashcardProgress.Create(flashcard.Id));

        if (progressOption.IsNone)
        {
            await flashcardProgressRepository.Add(cardProgress, cancellationToken);
        }

        cardProgress.MarkAsMastered(DateTime.UtcNow);
        await flashcardProgressRepository.SaveChangesAsync(cancellationToken);

        return FlashcardDto.FromDomainModel(flashcard, cardProgress.Progress);
    }
}
