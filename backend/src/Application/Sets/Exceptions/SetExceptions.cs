using Domain.Categories;
using Domain.Sets;

namespace Application.Sets.Exceptions;

public abstract class SetException(SetId setId, string message, Exception? innerException = null)
    : Exception(message, innerException)
{
    public SetId SetId { get; } = setId;
}

public class SetNotFoundException(SetId setId)
    : SetException(setId, $"Set not found under id {setId}");

public class SetAlreadyExistsException(SetId setId)
    : SetException(setId, $"Set already exists under id {setId}");

public class SetCategoryNotFoundException(SetId setId, CategoryId categoryId)
    : SetException(setId, $"Category with id '{categoryId.Value}' was not found.");

public class CategoryNotInSetException(SetId setId, CategoryId categoryId)
    : SetException(setId, $"Category with id '{categoryId.Value}' is not associated with set '{setId.Value}'.");

public class CategoryAlreadyInSetException(SetId setId, CategoryId categoryId)
    : SetException(setId, $"Category with id '{categoryId.Value}' is already associated with set '{setId.Value}'.");

public class SetUnhandledException(SetId setId, Exception? innerException = null)
    : SetException(setId, $"Unhandled set exception under id {setId}", innerException);
