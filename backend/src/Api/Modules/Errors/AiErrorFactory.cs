using Application.Common.Errors;
using Microsoft.AspNetCore.Mvc;

namespace Api.Modules.Errors;

public static class AiErrorFactory
{
    public static ObjectResult ToObjectResult(this AiError error)
    {
        return new ObjectResult(new { error = error.Message })
        {
            StatusCode = error switch
            {
                AiError.RateLimitExceeded => StatusCodes.Status429TooManyRequests,
                AiError.ServiceUnavailable => StatusCodes.Status503ServiceUnavailable,
                AiError.InvalidResponse => StatusCodes.Status502BadGateway,
                AiError.BadRequest => StatusCodes.Status400BadRequest,
                _ => StatusCodes.Status500InternalServerError
            }
        };
    }
}
