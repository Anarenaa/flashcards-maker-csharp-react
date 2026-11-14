namespace Application.Common.Errors;

public abstract record AiError(string Message)
{
    public record RateLimitExceeded(string Message = "AI service rate limit exceeded.") : AiError(Message);
    public record ServiceUnavailable(string Message = "AI service is currently unavailable.") : AiError(Message);
    public record InvalidResponse(string Message = "Failed to parse AI response.") : AiError(Message);
    public record BadRequest(string Message = "Invalid request to AI service.") : AiError(Message);
}
