using Domain.Sets;

namespace Domain.Categories;

public class Category
{
    public CategoryId Id { get; }
    public string Name { get; private set; }
    public DateTime CreatedAt { get; }
    public DateTime? UpdatedAt { get; private set; }

    public ICollection<SetCategory> SetCategories { get; } = new List<SetCategory>();

    private Category(CategoryId id, string name, DateTime createdAt, DateTime? updatedAt = null)
    {
        Id = id;
        Name = name;
        CreatedAt = createdAt;
        UpdatedAt = updatedAt;
    }

    public static Category New(string name)
        => new(CategoryId.New(), name.Trim(), DateTime.UtcNow);

    public static Category New(CategoryId id, string name)
        => new(id, name.Trim(), DateTime.UtcNow);

    public void UpdateName(string name)
    {
        Name = name.Trim();
        UpdatedAt = DateTime.UtcNow;
    }
}
