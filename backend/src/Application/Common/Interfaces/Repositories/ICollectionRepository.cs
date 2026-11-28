using Domain.Collections;
using LanguageExt;

namespace Application.Common.Interfaces.Repositories;

public interface ICollectionRepository
{
    Task<Option<Collection>> GetById(CollectionId id, CancellationToken cancellationToken);
    Task<Option<Collection>> GetByName(string name, CancellationToken cancellationToken);
    Task<Collection> Add(Collection collection, CancellationToken cancellationToken);
    Task<Collection> Update(Collection collection, CancellationToken cancellationToken);
    Task<Collection> Delete(Collection collection, CancellationToken cancellationToken);
}
