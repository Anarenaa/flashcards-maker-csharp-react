using Application.Common.Dtos;
using Domain.Collections;
using LanguageExt;

namespace Application.Common.Interfaces.Queries;

public interface ICollectionQueries
{
    Task<IReadOnlyList<CollectionDto>> GetAll(CancellationToken cancellationToken);
    Task<Option<CollectionDto>> GetById(CollectionId id, CancellationToken cancellationToken);
}
