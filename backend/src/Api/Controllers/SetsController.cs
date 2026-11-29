using Application.Common.Dtos;
using Api.Dtos;
using Api.Modules.Errors;
using Application.Common.Interfaces.Queries;
using Application.Common.Models;
using Application.Sets.Commands;
using Application.Sets.Queries;
using Domain.Categories;
using Domain.Sets;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[Route("api/sets")]
[ApiController]
public class SetsController(ISender sender, ISetQueries setQueries, IFlashcardQueries flashcardQueries) : ControllerBase
{
    // GET /api/sets?pageNumber=value&pageSize=value&searchTerm=value...
    [HttpGet]
    public async Task<ActionResult<PagedResult<SetDto>>> GetSets(
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? searchTerm = null,
        [FromQuery] string? fromLang = null,
        [FromQuery] string? toLang = null,
        [FromQuery] bool? isPublic = null,
        [FromQuery] string? sortBy = "CreatedAt",
        [FromQuery] bool sortDescending = true,
        [FromQuery] long? categoryId = null,
        [FromQuery] long? collectionId = null,
        CancellationToken cancellationToken = default)
    {
        var filters = new SetFilterOptions(searchTerm, fromLang, toLang, isPublic, sortBy, sortDescending, categoryId, collectionId);

        var pagedSets = await setQueries.GetAllPaged(
            pageNumber, 
            pageSize,
            filters,
            cancellationToken);
        
        return Ok(pagedSets);
    }

    // GET /api/sets/{id}
    [HttpGet("{id:long}")]
    public async Task<ActionResult<SetDto>> GetSet(
        long id,
        CancellationToken cancellationToken)
    {
        var set = await setQueries.GetById(new SetId(id), cancellationToken);

        return set.Match<ActionResult<SetDto>>(
            c => Ok(c),
            () => NotFound());
    }
    // GET /api/sets/{id}/flashcards?pageNumber=value&pageSize=value
    [HttpGet("{id:long}/flashcards")]
    public async Task<ActionResult<PagedResult<FlashcardDto>>> GetFlashcardsBySet(
        long id,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int? pageSize = null,
        CancellationToken cancellationToken = default)
    {
        var result = await flashcardQueries.GetAllPaged(
            pageNumber, 
            pageSize, 
            new SetId(id), 
            cancellationToken);
        return Ok(result);
    }

    // POST /api/sets
    [HttpPost]
    public async Task<ActionResult<SetDto>> CreateSet(
        [FromBody] CreateSetDto request,
        CancellationToken cancellationToken)
    {
        var input = new CreateSetCommand
        {
            Name = request.Name,
            Description = request.Description,
            Type = request.Type,
            FromLang = request.FromLang,
            ToLang = request.ToLang,
            IsPublic = request.IsPublic
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<SetDto>>(
            c => CreatedAtAction(nameof(GetSet), new { id = c.Id.Value }, SetDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // POST /api/sets/save-from-draft
    [HttpPost("save-from-draft")]
    public async Task<ActionResult<SetDto>> SaveFromDraft(
        [FromBody] CreateSetFromDraftDto request,
        CancellationToken cancellationToken)
    {
        var input = new CreateSetFromDraftCommand
        {
            Name = request.Name,
            Description = request.Description,
            Type = request.Type,
            FromLang = request.FromLang,
            ToLang = request.ToLang,
            IsPublic = request.IsPublic,
            Flashcards = request.Flashcards
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<SetDto>>(
            c => CreatedAtAction(nameof(GetSet), new { id = c.Id.Value }, SetDto.FromDomainModel(c, c.Flashcards.Count)),
            e => e.ToObjectResult());
    }

    // PUT /api/sets/{id}
    [HttpPut("{id:long}")]
    public async Task<ActionResult<SetDto>> UpdateSet(
        long id,
        [FromBody] UpdateSetDto request,
        CancellationToken cancellationToken)
    {
        var input = new UpdateSetCommand
        {
            SetId = id,
            Name = request.Name,
            Description = request.Description,
            Type = request.Type,
            FromLang = request.FromLang,
            ToLang = request.ToLang,
            IsPublic = request.IsPublic
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<SetDto>>(
            c => Ok(SetDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // DELETE /api/sets/{id}
    [HttpDelete("{id:long}")]
    public async Task<ActionResult<SetDto>> DeleteSet(long id, CancellationToken cancellationToken)
    {
        var input = new DeleteSetCommand
        {
            SetId = id
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<SetDto>>(
            c => Ok(SetDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // POST /api/sets/{id}/categories/{categoryId}
    [HttpPost("{id:long}/categories/{categoryId:long}")]
    public async Task<IActionResult> AddCategory(
        long id,
        long categoryId,
        CancellationToken cancellationToken)
    {
        var input = new AddCategoryToSetCommand
        {
            SetId = new SetId(id),
            CategoryId = new CategoryId(categoryId)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<IActionResult>(
            _ => Ok(),
            e => e.ToObjectResult());
    }

    // DELETE /api/sets/{id}/categories/{categoryId}
    [HttpDelete("{id:long}/categories/{categoryId:long}")]
    public async Task<IActionResult> RemoveCategory(
        long id,
        long categoryId,
        CancellationToken cancellationToken)
    {
        var input = new RemoveCategoryFromSetCommand
        {
            SetId = new SetId(id),
            CategoryId = new CategoryId(categoryId)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<IActionResult>(
            _ => Ok(),
            e => e.ToObjectResult());
    }

    // POST /api/sets/ai/draft
    [HttpPost("ai/draft")]
    public async Task<ActionResult<GeneratedSetDraftDto>> GenerateDraft(
        [FromForm] GenerateSetDraftApiRequest request,
        CancellationToken cancellationToken)
    {
        Stream? fileStream = request.File?.OpenReadStream();
        var query = new GenerateSetDraftQuery
        {
            Prompt = request.Prompt,
            Type = SetType.From(request.Type),
            FromLang = request.FromLang,
            ToLang = request.ToLang,
            CardsCount = request.CardsCount,
            FileStream = fileStream,
            ContentType = request.ResolveContentType()
        };

        var result = await sender.Send(query, cancellationToken);

        return result.Match<ActionResult<GeneratedSetDraftDto>>(
            draft => Ok(draft),
            error => error.ToObjectResult());
    }

    // POST /api/sets/{id}/progress/reset?page=1&pageSize=10
    [HttpPost("{id:long}/progress/reset")]
    public async Task<IActionResult> ResetSetProgress(
        long id,
        [FromQuery] int? page = null,
        [FromQuery] int? pageSize = null,
        CancellationToken cancellationToken = default)
    {
        var result = await sender.Send(new ResetSetProgressCommand(id, page, pageSize), cancellationToken);
        return result.Match<IActionResult>(
            _ => Ok(),
            error => error.ToObjectResult());
    }
}