using Application.Practice.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace Api.Modules.Errors;

public static class PracticeErrorFactory
{
    public static ObjectResult ToObjectResult(this PracticeException error)
    {
        return new ObjectResult(error.Message)
        {
            StatusCode = error switch
            {
                PracticeSetNotFoundException => StatusCodes.Status404NotFound,
                PracticeEmptySessionException => StatusCodes.Status400BadRequest,
                PracticeActivityModeLockedException => StatusCodes.Status409Conflict,
                PracticeCardModeLockedException => StatusCodes.Status409Conflict,
                PracticeUnhandledException => StatusCodes.Status500InternalServerError,
                _ => throw new NotImplementedException("Practice error handler is not implemented.")
            }
        };
    }
}
