using Domain.Flashcards;
using Domain.Practice;
using Infrastructure.Persistence.Converters;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class FlashcardProgressConfiguration : IEntityTypeConfiguration<FlashcardProgress>
{
    public void Configure(EntityTypeBuilder<FlashcardProgress> builder)
    {
        builder.HasKey(x => x.FlashcardId);

        builder.Property(x => x.FlashcardId)
            .HasConversion(id => id.Value, value => new FlashcardId(value))
            .ValueGeneratedNever();

        builder.Property(x => x.Progress)
            .HasColumnType("real")
            .HasDefaultValue(0.0f)
            .IsRequired();

        builder.Property(x => x.LastReviewedAt)
            .HasConversion(new DateTimeUtcConverter())
            .HasColumnType("timestamp with time zone");

        builder.HasOne(x => x.Flashcard)
            .WithOne(f => f.Progress)
            .HasForeignKey<FlashcardProgress>(x => x.FlashcardId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
