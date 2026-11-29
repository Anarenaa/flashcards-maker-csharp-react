using Application.Common.Interfaces.Queries;
using Application.Common.Interfaces.Repositories;
using Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Infrastructure.Persistence;

public static class ConfigurePersistenceServices
{
    public static void AddPersistenceServices(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection");
        var dataSourceBuilder = new NpgsqlDataSourceBuilder(connectionString);
        dataSourceBuilder.EnableDynamicJson();
        var dataSource = dataSourceBuilder.Build();

        services.AddDbContext<ApplicationDbContext>(options => options
            .UseNpgsql(
                dataSource,
                builder => builder.MigrationsAssembly(typeof(ApplicationDbContext).Assembly.FullName))
            .UseSnakeCaseNamingConvention().ConfigureWarnings(warnings =>
            {
                warnings.Ignore(CoreEventId.ManyServiceProvidersCreatedWarning);
                warnings.Ignore(RelationalEventId.PendingModelChangesWarning);
            }));
        services.AddScoped<ApplicationDbContextInitialiser>();
        services.AddRepositories();
    }

    private static void AddRepositories(this IServiceCollection services)
    {
        // Registers both types sharing the exact same instance within the scope
        services.AddScoped<FlashcardRepository>();
        services.AddScoped<IFlashcardRepository>(provider =>
            provider.GetRequiredService<FlashcardRepository>());
        services.AddScoped<IFlashcardQueries>(provider =>
            provider.GetRequiredService<FlashcardRepository>());
        
        services.AddScoped<SetRepository>();
        services.AddScoped<ISetRepository>(provider =>
            provider.GetRequiredService<SetRepository>());
        services.AddScoped<ISetQueries>(provider =>
            provider.GetRequiredService<SetRepository>());

        services.AddScoped<CategoryRepository>();
        services.AddScoped<ICategoryRepository>(provider =>
            provider.GetRequiredService<CategoryRepository>());
        services.AddScoped<ICategoryQueries>(provider =>
            provider.GetRequiredService<CategoryRepository>());

        services.AddScoped<CollectionRepository>();
        services.AddScoped<ICollectionRepository>(provider =>
            provider.GetRequiredService<CollectionRepository>());
        services.AddScoped<ICollectionQueries>(provider =>
            provider.GetRequiredService<CollectionRepository>());

        services.AddScoped<FlashcardProgressRepository>();
        services.AddScoped<IFlashcardProgressRepository>(provider =>
            provider.GetRequiredService<FlashcardProgressRepository>());
        services.AddScoped<IFlashcardProgressQueries>(provider =>
            provider.GetRequiredService<FlashcardProgressRepository>());
    }
}