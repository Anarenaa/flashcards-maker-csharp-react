using Api.Modules.Errors;
using Application.Categories.Commands;
using Application.Common.Dtos;
using Application.Common.Interfaces.Queries;
using Domain.Categories;
using MediatR;
using Microsoft.AspNetCore.Mvc;

namespace Api.Controllers;

[Route("api/categories")]
[ApiController]
public class CategoriesController(ISender sender, ICategoryQueries categoryQueries) : ControllerBase
{
    // GET /api/categories
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<CategoryDto>>> GetCategories(CancellationToken cancellationToken)
    {
        var categories = await categoryQueries.GetAll(cancellationToken);
        return Ok(categories);
    }

    // GET /api/categories/{id}
    [HttpGet("{id:long}")]
    public async Task<ActionResult<CategoryDto>> GetCategory(long id, CancellationToken cancellationToken)
    {
        var category = await categoryQueries.GetById(new CategoryId(id), cancellationToken);

        return category.Match<ActionResult<CategoryDto>>(
            c => Ok(c),
            () => NotFound());
    }

    // POST /api/categories
    [HttpPost]
    public async Task<ActionResult<CategoryDto>> CreateCategory(
        [FromBody] CreateCategoryDto request,
        CancellationToken cancellationToken)
    {
        var input = new CreateCategoryCommand
        {
            Name = request.Name
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CategoryDto>>(
            c => CreatedAtAction(nameof(GetCategory), new { id = c.Id.Value }, CategoryDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // PUT /api/categories/{id}
    [HttpPut("{id:long}")]
    public async Task<ActionResult<CategoryDto>> UpdateCategory(
        long id,
        [FromBody] UpdateCategoryDto request,
        CancellationToken cancellationToken)
    {
        var input = new UpdateCategoryCommand
        {
            CategoryId = new CategoryId(id),
            Name = request.Name
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CategoryDto>>(
            c => Ok(CategoryDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }

    // DELETE /api/categories/{id}
    [HttpDelete("{id:long}")]
    public async Task<ActionResult<CategoryDto>> DeleteCategory(long id, CancellationToken cancellationToken)
    {
        var input = new DeleteCategoryCommand
        {
            CategoryId = new CategoryId(id)
        };

        var result = await sender.Send(input, cancellationToken);

        return result.Match<ActionResult<CategoryDto>>(
            c => Ok(CategoryDto.FromDomainModel(c)),
            e => e.ToObjectResult());
    }
}
