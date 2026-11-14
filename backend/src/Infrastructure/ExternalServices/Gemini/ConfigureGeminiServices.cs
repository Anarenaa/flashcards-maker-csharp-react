using Application.Common.Interfaces.ExternalServices;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.ExternalServices.Gemini;

public static class ConfigureGeminiServices
{
    public static IServiceCollection AddGeminiServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.Configure<GeminiOptions>(configuration.GetSection(GeminiOptions.SectionName));

        var geminiSection = configuration.GetSection(GeminiOptions.SectionName);
        var baseUrl = geminiSection["BaseUrl"] ?? "https://generativelanguage.googleapis.com/v1beta/";

        services.AddHttpClient<IAiService, GeminiService>(client =>
        {
            client.BaseAddress = new Uri(baseUrl);
            var timeoutSeconds = int.TryParse(geminiSection["TimeoutSeconds"], out var t) ? t : 60;
            client.Timeout = TimeSpan.FromSeconds(timeoutSeconds);
        });

        return services;
    }
}
