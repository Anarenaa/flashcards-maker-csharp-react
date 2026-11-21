using Domain.Categories;

namespace Domain.Sets;

public class SetCategory
{
    public SetId SetId { get; }
    public CategoryId CategoryId { get; }

    public Set? Set { get; } = null;
    public Category? Category { get; } = null;

    private SetCategory(SetId setId, CategoryId categoryId)
    {
        SetId = setId;
        CategoryId = categoryId;
    }

    public static SetCategory New(SetId setId, CategoryId categoryId)
        => new(setId, categoryId);
}
