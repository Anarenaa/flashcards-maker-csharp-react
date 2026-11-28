using Domain.Collections;
using Domain.Sets;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class CollectionSetsConfiguration : IEntityTypeConfiguration<CollectionSet>
{
    public void Configure(EntityTypeBuilder<CollectionSet> builder)
    {
        builder.HasKey(x => new { x.CollectionId, x.SetId });

        builder.Property(x => x.CollectionId)
            .HasConversion(x => x.Value, x => new CollectionId(x));

        builder.HasOne(x => x.Collection)
            .WithMany(x => x.CollectionSets)
            .HasForeignKey(x => x.CollectionId)
            .OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("fk_collection_sets_collections_id");

        builder.Property(x => x.SetId)
            .HasConversion(x => x.Value, x => new SetId(x));

        builder.HasOne(x => x.Set)
            .WithMany(x => x.CollectionSets)
            .HasForeignKey(x => x.SetId)
            .OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("fk_collection_sets_sets_id");
    }
}
