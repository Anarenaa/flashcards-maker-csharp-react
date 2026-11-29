using Domain.Sets;

namespace Application.Practice.Exceptions;

public abstract class PracticeException(string message, Exception? innerException = null)
    : Exception(message, innerException)
{
}

public class PracticeSetNotFoundException(SetId setId)
    : PracticeException($"Set with id '{setId.Value}' was not found for practice session.");

public class PracticeEmptySessionException(SetId setId)
    : PracticeException($"Cannot start practice session for set '{setId.Value}' because no flashcards were provided.");

public class PracticeActivityModeLockedException(Domain.Practice.PracticeActivityType mode, float currentProgress, float requiredProgress)
    : PracticeException($"Activity mode '{mode}' is locked. Current progress is {currentProgress:P0}, but {requiredProgress:P0} is required.");

public class PracticeCardModeLockedException(Domain.Flashcards.FlashcardId flashcardId, Domain.Practice.PracticeActivityType mode, float currentProgress, float requiredProgress)
    : PracticeException($"Card '{flashcardId.Value}' cannot practice '{mode}'. Current progress is {currentProgress:P0}, but {requiredProgress:P0} is required.");

public class PracticeUnhandledException(string message, Exception? innerException = null)
    : PracticeException(message, innerException);
