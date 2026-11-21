using Domain.Categories;

namespace Application.Categories.Exceptions;

public abstract class CategoryException(CategoryId id, string message, Exception? innerException = null)
    : Exception(message, innerException)
{
    public CategoryId CategoryId { get; } = id;
}

public class CategoryNotFoundException(CategoryId id)
    : CategoryException(id, $"Category with id '{id.Value}' was not found.");

public class CategoryAlreadyExistsException(string name)
    : CategoryException(CategoryId.Empty(), $"Category with name '{name}' already exists.");

public class CategoryUnhandledException(CategoryId id, Exception? innerException = null)
    : CategoryException(id, "Unhandled exception occurred while processing category.", innerException);
