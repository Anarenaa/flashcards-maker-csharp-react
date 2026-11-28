using Api.Modules.Errors;
using Application.Collections.Commands;
using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Application.Common.Models;
using Domain.Collections;
using Domain.Sets;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[Route("api/collections")]
[ApiController]
public class CollectionsController(
    ISender sender, 
    ICollectionQueries collectionQueries,
    ISetQueries setQueries) : ControllerBase
{
    // GET /api/collections
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CollectionDto>>> GetCollections(CancellationToken cancellationToken)
    {
        var collections = await collectionQueries.GetAll(cancellationToken);
        return Ok(collections);
    }

    // GET /api/collections/{id}
    [HttpGet("{id:long}")]
    public async Task<ActionResult<CollectionDto>> GetCollection(long id, CancellationToken cancellationToken)
    {
        var collection = await collectionQueries.GetById(new CollectionId(id), cancellationToken);

        return collection.Match<ActionResult<CollectionDto>>(
            c => Ok(c),
            () => NotFound());
    }

    // GET /api/collections/{id}/sets?pageNumber=value&pageSize=value...
    [HttpGet("{id:long}/sets")]
    public async Task<ActionResult<PagedResult<SetDto>>> GetSetsByCollection(
        long id,
        [FromQuery] int pageNumber = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? searchTerm = null,
        [FromQuery] string? sortBy = "CreatedAt",
        [FromQuery] bool sortDescending = true,
        CancellationToken cancellationToken = default)
    {
        var collection = await collectionQueries.GetById(new CollectionId(id), cancellationToken);
        if (collection.IsNone)
        {
            return NotFound();
        }

        var filters = new SetFilterOptions(
            SearchTerm: searchTerm,
            SortBy: sortBy,
            SortDescending: sortDescending,
            CollectionId: id);

        var pagedSets = await setQueries.GetAllPaged(
            pageNumber,
            pageSize,
            filters,
            cancellationToken);

        return Ok(pagedSets);
    }

    // POST /api/collections
    [HttpPost]
    public async Task<ActionResult<CollectionDto>> CreateCollection(
        [FromBody] CreateCollectionDto request,
        CancellationToken cancellationToken)
    {
        var input = new CreateCollectionCommand
        {
            Name = request.Name,
            Description = request.Description
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CollectionDto>>(
            c => CreatedAtAction(nameof(GetCollection), new { id = c.Id.Value }, CollectionDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // PUT /api/collections/{id}
    [HttpPut("{id:long}")]
    public async Task<ActionResult<CollectionDto>> UpdateCollection(
        long id,
        [FromBody] UpdateCollectionDto request,
        CancellationToken cancellationToken)
    {
        var input = new UpdateCollectionCommand
        {
            CollectionId = new CollectionId(id),
            Name = request.Name,
            Description = request.Description
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CollectionDto>>(
            c => Ok(CollectionDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // DELETE /api/collections/{id}
    [HttpDelete("{id:long}")]
    public async Task<ActionResult<CollectionDto>> DeleteCollection(long id, CancellationToken cancellationToken)
    {
        var input = new DeleteCollectionCommand
        {
            CollectionId = new CollectionId(id)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CollectionDto>>(
            c => Ok(CollectionDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // POST /api/collections/{id}/sets/{setId}
    [HttpPost("{id:long}/sets/{setId:long}")]
    public async Task<IActionResult> AddSet(
        long id,
        long setId,
        CancellationToken cancellationToken)
    {
        var input = new AddSetToCollectionCommand
        {
            CollectionId = new CollectionId(id),
            SetId = new SetId(setId)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<IActionResult>(
            _ => Ok(),
            e => e.ToObjectResult());
    }

    // DELETE /api/collections/{id}/sets/{setId}
    [HttpDelete("{id:long}/sets/{setId:long}")]
    public async Task<IActionResult> RemoveSet(
        long id,
        long setId,
        CancellationToken cancellationToken)
    {
        var input = new RemoveSetFromCollectionCommand
        {
            CollectionId = new CollectionId(id),
            SetId = new SetId(setId)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<IActionResult>(
            _ => Ok(),
            e => e.ToObjectResult());
    }
}
