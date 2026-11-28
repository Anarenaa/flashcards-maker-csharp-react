using Domain.Sets;

namespace Domain.Collections;

public class Collection
{
    public CollectionId Id { get; }
    public string Name { get; private set; }
    public string? Description { get; private set; }
    public DateTime CreatedAt { get; }
    public DateTime? UpdatedAt { get; private set; }

    public ICollection<CollectionSet> CollectionSets { get; } = new List<CollectionSet>();

    private Collection(CollectionId id, string name, string? description, DateTime createdAt, DateTime? updatedAt = null)
    {
        Id = id;
        Name = name;
        Description = description;
        CreatedAt = createdAt;
        UpdatedAt = updatedAt;
    }

    public static Collection New(string name, string? description = null)
        => new(CollectionId.New(), name.Trim(), description?.Trim(), DateTime.UtcNow);

    public static Collection New(CollectionId id, string name, string? description = null)
        => new(id, name.Trim(), description?.Trim(), DateTime.UtcNow);

    public void UpdateDetails(string name, string? description)
    {
        Name = name.Trim();
        Description = description?.Trim();
        UpdatedAt = DateTime.UtcNow;
    }

    public bool HasSet(SetId setId)
        => CollectionSets.Any(cs => cs.SetId == setId);

    public void AddSet(SetId setId)
    {
        if (!HasSet(setId))
        {
            CollectionSets.Add(CollectionSet.New(Id, setId));
            UpdatedAt = DateTime.UtcNow;
        }
    }

    public void RemoveSet(SetId setId)
    {
        var existing = CollectionSets.FirstOrDefault(cs => cs.SetId == setId);
        if (existing is not null)
        {
            CollectionSets.Remove(existing);
            UpdatedAt = DateTime.UtcNow;
        }
    }
}
