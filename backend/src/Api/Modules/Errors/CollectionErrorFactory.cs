using Application.Collections.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace Api.Modules.Errors;

public static class CollectionErrorFactory
{
    public static ObjectResult ToObjectResult(this CollectionException error)
    {
        return new ObjectResult(error.Message)
        {
            StatusCode = error switch
            {
                CollectionNotFoundException => StatusCodes.Status404NotFound,
                CollectionSetNotFoundException => StatusCodes.Status404NotFound,
                SetNotInCollectionException => StatusCodes.Status404NotFound,
                CollectionAlreadyExistsException => StatusCodes.Status409Conflict,
                SetAlreadyInCollectionException => StatusCodes.Status409Conflict,
                CollectionUnhandledException => StatusCodes.Status500InternalServerError,
                _ => throw new NotImplementedException("Collection error handler is not implemented.")
            }
        };
    }
}
