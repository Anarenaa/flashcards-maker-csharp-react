using Domain.Flashcards;

namespace Domain.Practice;

public class FlashcardProgress
{
    public FlashcardId FlashcardId { get; private set; } = null!;
    public float Progress { get; private set; }
    public DateTime? LastReviewedAt { get; private set; }

    // Navigation property for EF Core
    public Flashcard? Flashcard { get; private set; }

    private FlashcardProgress() { }

    public static FlashcardProgress Create(FlashcardId flashcardId)
    {
        return new FlashcardProgress
        {
            FlashcardId = flashcardId,
            Progress = 0.0f,
            LastReviewedAt = null
        };
    }

    public void ApplyPracticeResult(PracticeActivityType activityType, bool isCorrect, DateTime reviewedAt)
    {
        LastReviewedAt = reviewedAt;

        if (!isCorrect)
        {
            return;
        }

        var limit = GetModeLimit(activityType);
        var increase = GetProgressIncrease(activityType);

        if (Progress < limit)
        {
            Progress = Math.Min(limit, Progress + increase);
        }
    }

    public void Reset()
    {
        Progress = 0.0f;
    }

    public void MarkAsMastered(DateTime reviewedAt)
    {
        Progress = 1.0f;
        LastReviewedAt = reviewedAt;
    }

    public static float GetModeLimit(PracticeActivityType type) => type switch
    {
        PracticeActivityType.Review => 0.10f,
        PracticeActivityType.Quiz => 0.30f,
        PracticeActivityType.Matching => 0.50f,
        PracticeActivityType.Writing => 0.90f,
        PracticeActivityType.Mixed => 1.00f,
        _ => 0.0f
    };

    public static float GetRequiredProgress(PracticeActivityType type) => type switch
    {
        PracticeActivityType.Review => 0.0f,
        PracticeActivityType.Quiz => 0.10f,
        PracticeActivityType.Matching => 0.30f,
        PracticeActivityType.Writing => 0.50f,
        PracticeActivityType.Mixed => 0.90f,
        _ => 0.0f
    };

    private static float GetProgressIncrease(PracticeActivityType type) => type switch
    {
        PracticeActivityType.Review => 0.10f,
        PracticeActivityType.Quiz => 0.20f,
        PracticeActivityType.Matching => 0.20f,
        PracticeActivityType.Writing => 0.40f,
        PracticeActivityType.Mixed => 0.10f,
        _ => 0.0f
    };
}
