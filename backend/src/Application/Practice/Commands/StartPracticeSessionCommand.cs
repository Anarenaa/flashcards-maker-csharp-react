using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Application.Practice.Exceptions;
using Application.Practice.Services;
using Domain.Practice;
using Domain.Sets;
using LanguageExt;
using MediatR;
using Set = Domain.Sets.Set;

namespace Application.Practice.Commands;

public record StartPracticeSessionCommand(
    long SetId,
    PracticeActivityType? RequestedMode = null,
    bool IsReversed = false,
    int? Page = null,
    int? PageSize = null) : IRequest<Either<PracticeException, PracticeSessionDto>>;

public class StartPracticeSessionCommandHandler(
    ISetRepository setRepository,
    IFlashcardQueries flashcardQueries,
    IPracticeSessionGenerator sessionGenerator)
    : IRequestHandler<StartPracticeSessionCommand, Either<PracticeException, PracticeSessionDto>>
{
    public async Task<Either<PracticeException, PracticeSessionDto>> Handle(
        StartPracticeSessionCommand request,
        CancellationToken cancellationToken)
    {
        var setId = new SetId(request.SetId);
        var setOption = await setRepository.GetById(setId, cancellationToken);

        return await setOption.MatchAsync(
            set => CreateSessionForSet(set, request, cancellationToken),
            () => new PracticeSetNotFoundException(setId));
    }

    private async Task<Either<PracticeException, PracticeSessionDto>> CreateSessionForSet(
        Set set,
        StartPracticeSessionCommand request,
        CancellationToken cancellationToken)
    {
        var pagedCards = await flashcardQueries.GetAllPaged(
            request.Page ?? 1,
            request.PageSize,
            set.Id,
            cancellationToken);

        if (pagedCards.Items.Count == 0)
        {
            return new PracticeEmptySessionException(set.Id);
        }

        var cards = pagedCards.Items;

        // Calculate average batch progress from FlashcardDto (already loaded via navigation property)
        var totalProgress = cards.Sum(c => c.Progress);
        var batchProgress = totalProgress / cards.Count;

        // If a specific mode was requested, check if it is unlocked
        if (request.RequestedMode.HasValue)
        {
            var requestedMode = request.RequestedMode.Value;
            var requiredProgress = FlashcardProgress.GetRequiredProgress(requestedMode);

            if (batchProgress < requiredProgress)
            {
                return new PracticeActivityModeLockedException(requestedMode, batchProgress, requiredProgress);
            }
        }

        var sessionMode = request.RequestedMode ?? sessionGenerator.DetermineMode(batchProgress);

        var practiceCards = await sessionGenerator.BuildCards(
            set.Id,
            cards,
            sessionMode,
            set.FromLang,
            set.ToLang,
            request.IsReversed,
            cancellationToken);

        return new PracticeSessionDto(sessionMode, practiceCards);
    }
}
