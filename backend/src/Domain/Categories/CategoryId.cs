namespace Domain.Categories;

public record CategoryId(long Value)
{
    public static CategoryId Empty() => new(0);
    public static CategoryId New() => new(0);
    public override string ToString() => Value.ToString();
}
