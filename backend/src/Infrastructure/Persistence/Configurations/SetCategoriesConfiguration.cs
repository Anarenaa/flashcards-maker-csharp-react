using Domain.Categories;
using Domain.Sets;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Infrastructure.Persistence.Configurations;

public class SetCategoriesConfiguration : IEntityTypeConfiguration<SetCategory>
{
    public void Configure(EntityTypeBuilder<SetCategory> builder)
    {
        builder.HasKey(x => new { x.SetId, x.CategoryId });

        builder.Property(x => x.SetId)
            .HasConversion(x => x.Value, x => new SetId(x));

        builder.HasOne(x => x.Set)
            .WithMany(x => x.SetCategories)
            .HasForeignKey(x => x.SetId)
            .OnDelete(DeleteBehavior.Cascade)
            .HasConstraintName("fk_set_categories_sets_id");

        builder.Property(x => x.CategoryId)
            .HasConversion(x => x.Value, x => new CategoryId(x));

        builder.HasOne(x => x.Category)
            .WithMany(x => x.SetCategories)
            .HasForeignKey(x => x.CategoryId)
            .OnDelete(DeleteBehavior.Restrict)
            .HasConstraintName("fk_set_categories_categories_id");
    }
}
