using System.Reflection;
using Domain.Categories;
using Domain.Collections;
using Domain.Flashcards;
using Domain.Practice;
using Domain.Sets;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Persistence;

public class ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : DbContext(options)
{
    public DbSet<Flashcard> Flashcards { get; init; }
    public DbSet<Set> Sets { get; init; }
    public DbSet<Category> Categories { get; init; }
    public DbSet<SetCategory> SetCategories { get; init; }
    public DbSet<Collection> Collections { get; init; }
    public DbSet<CollectionSet> CollectionSets { get; init; }
    public DbSet<FlashcardProgress> FlashcardProgresses { get; init; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
        base.OnModelCreating(modelBuilder);
    }
}
