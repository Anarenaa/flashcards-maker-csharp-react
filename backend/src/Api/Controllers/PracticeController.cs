using Application.Common.Dtos;
using Api.Modules.Errors;
using Application.Practice.Commands;
using Domain.Practice;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[ApiController]
[Route("api")]
public class PracticeController(ISender sender) : ControllerBase
{
    // POST /api/sets/{setId}/sessions
    [HttpPost("sets/{setId:long}/sessions")]
    public async Task<ActionResult<PracticeSessionDto>> StartSession(
        long setId,
        [FromQuery] PracticeActivityType? mode,
        [FromQuery] bool isReversed,
        [FromQuery] int? page,
        [FromQuery] int? pageSize,
        CancellationToken cancellationToken)
    {
        var command = new StartPracticeSessionCommand(
            SetId: setId,
            RequestedMode: mode,
            IsReversed: isReversed,
            Page: page,
            PageSize: pageSize);

        var result = await sender.Send(command, cancellationToken);

        return result.Match<ActionResult<PracticeSessionDto>>(
            dto => Ok(dto),
            error => error.ToObjectResult());
    }

    // POST /api/practice/results
    [HttpPost("practice/results")]
    public async Task<ActionResult<SavePracticeResultsResponseDto>> SaveResults(
        [FromBody] List<PracticeResultDto> results,
        CancellationToken cancellationToken)
    {
        var result = await sender.Send(new SavePracticeResultsCommand(results), cancellationToken);
        return result.Match<ActionResult<SavePracticeResultsResponseDto>>(
            dto => Ok(dto),
            error => error.ToObjectResult());
    }

    // GET /api/practice/get-limits
    [HttpGet("practice/get-limits")]
    public ActionResult<PracticeLimitsDto> GetPracticeLimits()
    {
        var limits = new PracticeLimitsDto(
            ReviewLimit: FlashcardProgress.GetModeLimit(PracticeActivityType.Review),
            QuizLimit: FlashcardProgress.GetModeLimit(PracticeActivityType.Quiz),
            MatchingLimit: FlashcardProgress.GetModeLimit(PracticeActivityType.Matching),
            WritingLimit: FlashcardProgress.GetModeLimit(PracticeActivityType.Writing));

        return Ok(limits);
    }
}
