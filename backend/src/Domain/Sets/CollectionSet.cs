using Domain.Collections;

namespace Domain.Sets;

public class CollectionSet
{
    public CollectionId CollectionId { get; }
    public SetId SetId { get; }

    public Collection? Collection { get; } = null;
    public Set? Set { get; } = null;

    private CollectionSet(CollectionId collectionId, SetId setId)
    {
        CollectionId = collectionId;
        SetId = setId;
    }

    public static CollectionSet New(CollectionId collectionId, SetId setId)
        => new(collectionId, setId);
}
