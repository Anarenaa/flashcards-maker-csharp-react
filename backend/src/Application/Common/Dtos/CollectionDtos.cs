using Domain.Collections;

namespace Application.Common.Dtos;

public record CollectionDto(
    long Id,
    string Name,
    string? Description,
    int SetsCount,
    DateTime CreatedAt,
    DateTime? UpdatedAt)
{
    public static CollectionDto FromDomainModel(Collection collection, int setsCount = 0)
        => new(
            collection.Id.Value,
            collection.Name,
            collection.Description,
            setsCount,
            collection.CreatedAt,
            collection.UpdatedAt);
}

public record CreateCollectionDto(
    string Name,
    string? Description = null);

public record UpdateCollectionDto(
    string Name,
    string? Description = null);
