using Domain.Collections;
using Domain.Sets;

namespace Application.Collections.Exceptions;

public abstract class CollectionException(CollectionId id, string message, Exception? innerException = null)
    : Exception(message, innerException)
{
    public CollectionId CollectionId { get; } = id;
}

public class CollectionNotFoundException(CollectionId id)
    : CollectionException(id, $"Collection with id '{id.Value}' was not found.");

public class CollectionAlreadyExistsException(string name)
    : CollectionException(CollectionId.Empty(), $"Collection with name '{name}' already exists.");

public class CollectionSetNotFoundException(CollectionId collectionId, SetId setId)
    : CollectionException(collectionId, $"Set with id '{setId.Value}' was not found.");

public class SetNotInCollectionException(CollectionId collectionId, SetId setId)
    : CollectionException(collectionId, $"Set with id '{setId.Value}' is not in collection '{collectionId.Value}'.");

public class SetAlreadyInCollectionException(CollectionId collectionId, SetId setId)
    : CollectionException(collectionId, $"Set with id '{setId.Value}' is already in collection '{collectionId.Value}'.");

public class CollectionUnhandledException(CollectionId id, Exception? innerException = null)
    : CollectionException(id, "Unhandled exception occurred while processing collection.", innerException);
