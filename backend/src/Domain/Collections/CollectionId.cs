namespace Domain.Collections;

public record CollectionId(long Value)
{
    public static CollectionId Empty() => new(0);
    public static CollectionId New() => new(0);
    public override string ToString() => Value.ToString();
}
