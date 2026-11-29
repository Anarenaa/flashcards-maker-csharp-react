using Domain.Flashcards;
using Domain.Practice;
using FluentAssertions;
using Xunit;

namespace Domain.UnitTests.Practice;

public class FlashcardProgressTests
{
    private readonly FlashcardId _testCardId = new(42);
    private readonly DateTime _testDate = new(2026, 11, 28, 12, 0, 0, DateTimeKind.Utc);

    [Fact]
    public void Create_ShouldInitializeFlashcardProgressWithZeroProgress()
    {
        // Act
        var progress = FlashcardProgress.Create(_testCardId);

        // Assert
        progress.FlashcardId.Should().Be(_testCardId);
        progress.Progress.Should().Be(0.0f);
        progress.LastReviewedAt.Should().BeNull();
    }

    [Fact]
    public void ApplyPracticeResult_WhenIncorrect_ShouldUpdateTimestampWithoutIncreasingProgress()
    {
        // Arrange
        var progress = FlashcardProgress.Create(_testCardId);

        // Act
        progress.ApplyPracticeResult(PracticeActivityType.Quiz, isCorrect: false, _testDate);

        // Assert
        progress.Progress.Should().Be(0.0f);
        progress.LastReviewedAt.Should().Be(_testDate);
    }

    [Theory]
    [InlineData(PracticeActivityType.Review, 0.10f)]
    [InlineData(PracticeActivityType.Quiz, 0.20f)]
    [InlineData(PracticeActivityType.Matching, 0.20f)]
    [InlineData(PracticeActivityType.Writing, 0.40f)]
    [InlineData(PracticeActivityType.Mixed, 0.10f)]
    public void ApplyPracticeResult_WhenCorrect_ShouldIncreaseProgressByExpectedAmount(PracticeActivityType type, float expectedIncrease)
    {
        // Arrange
        var progress = FlashcardProgress.Create(_testCardId);

        // Act
        progress.ApplyPracticeResult(type, isCorrect: true, _testDate);

        // Assert
        progress.Progress.Should().BeApproximately(expectedIncrease, 0.001f);
        progress.LastReviewedAt.Should().Be(_testDate);
    }

    [Theory]
    [InlineData(PracticeActivityType.Review, 0.10f)]
    [InlineData(PracticeActivityType.Quiz, 0.30f)]
    [InlineData(PracticeActivityType.Matching, 0.50f)]
    [InlineData(PracticeActivityType.Writing, 0.90f)]
    [InlineData(PracticeActivityType.Mixed, 1.00f)]
    public void ApplyPracticeResult_ShouldNotExceedModeLimit(PracticeActivityType type, float modeLimit)
    {
        // Arrange
        var progress = FlashcardProgress.Create(_testCardId);

        // Act: Apply multiple times to exceed limit
        for (int i = 0; i < 10; i++)
        {
            progress.ApplyPracticeResult(type, isCorrect: true, _testDate);
        }

        // Assert
        progress.Progress.Should().BeApproximately(modeLimit, 0.001f);
    }

    [Fact]
    public void Reset_ShouldResetProgressToZero()
    {
        // Arrange
        var progress = FlashcardProgress.Create(_testCardId);
        progress.ApplyPracticeResult(PracticeActivityType.Writing, isCorrect: true, _testDate);
        progress.Progress.Should().BeGreaterThan(0);

        // Act
        progress.Reset();

        // Assert
        progress.Progress.Should().Be(0.0f);
    }

    [Fact]
    public void MarkAsMastered_ShouldSetProgressToOne()
    {
        // Arrange
        var progress = FlashcardProgress.Create(_testCardId);

        // Act
        progress.MarkAsMastered(_testDate);

        // Assert
        progress.Progress.Should().Be(1.0f);
        progress.LastReviewedAt.Should().Be(_testDate);
    }
}
