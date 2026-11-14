using Application.Common.Interfaces.Media;
using Microsoft.Extensions.DependencyInjection;

namespace Infrastructure.Media;

public static class ConfigureMediaServices
{
    public static IServiceCollection AddMediaServices(this IServiceCollection services)
    {
        services.AddSingleton<IImageProcessingService, ImageProcessingService>();
        return services;
    }
}
