using System.Net;
using System.Net.Http.Json;
using Application.Common.Dtos;
using Domain.Flashcards;
using Domain.Practice;
using Domain.Sets;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Tests.Common;
using Tests.Data.Sets;
using Xunit;

namespace Api.Tests.Integration.Practice;

public class PracticeControllerTests : BaseIntegrationTest, IAsyncLifetime
{
    private Set _testSet = null;
    private Flashcard _card1 = null;
    private Flashcard _card2 = null;

    public PracticeControllerTests(IntegrationTestWebFactory factory) : base(factory)
    {
    }

    public async Task InitializeAsync()
    {
        await Context.FlashcardProgresses.ExecuteDeleteAsync();
        await Context.CollectionSets.ExecuteDeleteAsync();
        await Context.Collections.ExecuteDeleteAsync();
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();

        _testSet = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(_testSet);
        await Context.SaveChangesAsync();

        _card1 = Flashcard.New("Apple", "Яблуко", _testSet.Id);
        _card2 = Flashcard.New("Book", "Книга", _testSet.Id);
        await Context.Flashcards.AddRangeAsync(_card1, _card2);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();
    }

    public async Task DisposeAsync()
    {
        await Context.FlashcardProgresses.ExecuteDeleteAsync();
        await Context.CollectionSets.ExecuteDeleteAsync();
        await Context.Collections.ExecuteDeleteAsync();
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();
    }

    [Fact]
    public async Task ShouldGetPracticeLimits()
    {
        // Act
        var response = await Client.GetAsync("api/practice/get-limits");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var limits = await response.Content.ReadFromJsonAsync<PracticeLimitsDto>();
        limits.Should().NotBeNull();
        limits.ReviewLimit.Should().Be(0.10f);
        limits.QuizLimit.Should().Be(0.30f);
        limits.MatchingLimit.Should().Be(0.50f);
        limits.WritingLimit.Should().Be(0.90f);
    }

    [Fact]
    public async Task ShouldSavePracticeResultsAndCalculateSetOverallProgress()
    {
        // Arrange: Start with Review mode (allowed at progress 0.0)
        var request = new List<PracticeResultDto>
        {
            new(_card1.Id.Value, IsCorrect: true, PracticeActivityType.Review),  // Review => +0.10
            new(_card2.Id.Value, IsCorrect: false, PracticeActivityType.Review) // Incorrect => 0.00
        };

        // Act - Save results
        var saveResponse = await Client.PostAsJsonAsync("api/practice/results", request);

        // Assert - Save response
        saveResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var resultDto = await saveResponse.Content.ReadFromJsonAsync<SavePracticeResultsResponseDto>();
        resultDto.Should().NotBeNull();
        resultDto.IncorrectFlashcardIds.Should().HaveCount(1);
        resultDto.IncorrectFlashcardIds.Should().ContainSingle(id => id == _card2.Id.Value);

        // Assert - DB state directly
        var card1ProgressInDb = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(p => p.FlashcardId == _card1.Id);
        card1ProgressInDb.Should().NotBeNull();
        card1ProgressInDb.Progress.Should().Be(0.10f);
        card1ProgressInDb.LastReviewedAt.Should().NotBeNull();

        var card2ProgressInDb = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(p => p.FlashcardId == _card2.Id);
        card2ProgressInDb.Should().NotBeNull();
        card2ProgressInDb.Progress.Should().Be(0.00f);
        card2ProgressInDb.LastReviewedAt.Should().NotBeNull();

        // Act - Query set details (which contains overall progress)
        var setResponse = await Client.GetAsync($"api/sets/{_testSet.Id.Value}");
        setResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var setDto = await setResponse.Content.ReadFromJsonAsync<SetDto>();
        setDto.Should().NotBeNull();
        setDto.Id.Should().Be(_testSet.Id.Value);
        setDto.Name.Should().Be(_testSet.Name);
        setDto.Description.Should().Be(_testSet.Description);
        setDto.Type.Should().Be(_testSet.Type);
        setDto.FromLang.Should().Be(_testSet.FromLang);
        setDto.ToLang.Should().Be(_testSet.ToLang);
        setDto.IsPublic.Should().Be(_testSet.IsPublic);
        // (0.10 + 0.0) / 2 = 0.05
        setDto.OverallProgress.Should().BeApproximately(0.05f, 0.001f);
    }

    [Fact]
    public async Task ShouldReturnConflictWhenSavingResultsForLockedActivityMode()
    {
        // Arrange: Card has 0.0 progress, but client tries to submit Writing result (requires 0.50)
        var cheatRequest = new List<PracticeResultDto>
        {
            new(_card1.Id.Value, IsCorrect: true, PracticeActivityType.Writing)
        };

        // Act
        var response = await Client.PostAsJsonAsync("api/practice/results", cheatRequest);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var errorMessage = await response.Content.ReadAsStringAsync();
        errorMessage.Should().NotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task ShouldResetSetProgressWithOrWithoutPagination()
    {
        // Arrange: Advance cards to 0.50 (required for Writing) step-by-step through modes
        // Review gives up to 0.10
        // Quiz gives up to 0.30
        // Matching gives up to 0.50
        var p1 = FlashcardProgress.Create(_card1.Id);
        var p2 = FlashcardProgress.Create(_card2.Id);
        var now = DateTime.UtcNow;

        p1.ApplyPracticeResult(PracticeActivityType.Review, true, now); // 0.10
        p2.ApplyPracticeResult(PracticeActivityType.Review, true, now); // 0.10

        p1.ApplyPracticeResult(PracticeActivityType.Quiz, true, now);   // 0.30
        p2.ApplyPracticeResult(PracticeActivityType.Quiz, true, now);   // 0.30

        p1.ApplyPracticeResult(PracticeActivityType.Matching, true, now); // 0.50
        p2.ApplyPracticeResult(PracticeActivityType.Matching, true, now); // 0.50

        await Context.FlashcardProgresses.AddRangeAsync(p1, p2);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Writing adds +0.40 up to 0.90
        var request = new List<PracticeResultDto>
        {
            new(_card1.Id.Value, IsCorrect: true, PracticeActivityType.Writing),
            new(_card2.Id.Value, IsCorrect: true, PracticeActivityType.Writing)
        };
        var postResults = await Client.PostAsJsonAsync("api/practice/results", request);
        postResults.StatusCode.Should().Be(HttpStatusCode.OK);

        // Act 1 - Reset page 1 only (card 1) via SetsController
        var resetPage1 = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/progress/reset?page=1&pageSize=1", null);
        resetPage1.StatusCode.Should().Be(HttpStatusCode.OK);

        var card1ProgressInDb = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(cp => cp.FlashcardId == _card1.Id);
        card1ProgressInDb.Should().NotBeNull();
        card1ProgressInDb.Progress.Should().Be(0.0f);

        var card2ProgressInDb = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(cp => cp.FlashcardId == _card2.Id);
        card2ProgressInDb.Should().NotBeNull();
        // 0.50 initial + 0.40 from writing = 0.90
        card2ProgressInDb.Progress.Should().BeApproximately(0.90f, 0.001f);

        // Act 2 - Reset entire set without pagination params
        var resetAll = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/progress/reset", null);
        resetAll.StatusCode.Should().Be(HttpStatusCode.OK);

        var card2ResetInDb = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(cp => cp.FlashcardId == _card2.Id);
        card2ResetInDb.Should().NotBeNull();
        card2ResetInDb.Progress.Should().Be(0.0f);

        var setResponse = await Client.GetAsync($"api/sets/{_testSet.Id.Value}");
        setResponse.StatusCode.Should().Be(HttpStatusCode.OK);
        var setDto = await setResponse.Content.ReadFromJsonAsync<SetDto>();
        setDto.Should().NotBeNull();
        setDto.OverallProgress.Should().Be(0.0f);
    }

    [Fact]
    public async Task ShouldMarkFlashcardAsMastered()
    {
        // Act - Mark card as mastered via FlashcardsController
        var markResponse = await Client.PostAsync($"api/flashcards/{_card1.Id.Value}/mark-mastered", null);
        markResponse.StatusCode.Should().Be(HttpStatusCode.OK);

        var dto = await markResponse.Content.ReadFromJsonAsync<FlashcardDto>();
        dto.Should().NotBeNull();
        dto.Id.Should().Be(_card1.Id.Value);
        dto.Term.Should().Be(_card1.Term);
        dto.Definition.Should().Be(_card1.Definition);
        dto.SetId.Should().Be(_testSet.Id.Value);
        dto.Progress.Should().Be(1.0f);

        // Assert in DB
        var cardProgress = await Context.FlashcardProgresses.AsNoTracking().FirstOrDefaultAsync(cp => cp.FlashcardId == _card1.Id);
        cardProgress.Should().NotBeNull();
        cardProgress.FlashcardId.Should().Be(_card1.Id);
        cardProgress.Progress.Should().Be(1.0f);
        cardProgress.LastReviewedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task ShouldStartPracticeSessionWithReviewModeByDefaultAndVerifyAllFields()
    {
        // Act: Default session for new set (progress = 0, isReversed = false)
        var response = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/sessions?isReversed=false", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await response.Content.ReadFromJsonAsync<PracticeSessionDto>();
        session.Should().NotBeNull();
        session.SelectedActivity.Should().Be(PracticeActivityType.Review);
        session.Flashcards.Should().HaveCount(2);

        // Verify all fields for card 1
        var card1Dto = session.Flashcards.First(c => c.Id == _card1.Id.Value);
        card1Dto.Term.Should().Be(_card1.Term);              // "Apple"
        card1Dto.Definition.Should().Be(_card1.Definition);  // "Яблуко"
        card1Dto.FromLang.Should().Be(_testSet.FromLang);    // "en"
        card1Dto.ToLang.Should().Be(_testSet.ToLang);        // "uk"
        card1Dto.CardActivityType.Should().Be(PracticeActivityType.Review);
        card1Dto.Options.Should().BeNull();

        // Verify all fields for card 2
        var card2Dto = session.Flashcards.First(c => c.Id == _card2.Id.Value);
        card2Dto.Term.Should().Be(_card2.Term);              // "Book"
        card2Dto.Definition.Should().Be(_card2.Definition);  // "Книга"
        card2Dto.FromLang.Should().Be(_testSet.FromLang);    // "en"
        card2Dto.ToLang.Should().Be(_testSet.ToLang);        // "uk"
        card2Dto.CardActivityType.Should().Be(PracticeActivityType.Review);
        card2Dto.Options.Should().BeNull();
    }

    [Fact]
    public async Task ShouldSwapTermsAndLanguagesWhenIsReversedIsTrue()
    {
        // Act: Default session with isReversed = true
        var response = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/sessions?isReversed=true", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await response.Content.ReadFromJsonAsync<PracticeSessionDto>();
        session.Should().NotBeNull();
        session.SelectedActivity.Should().Be(PracticeActivityType.Review);
        session.Flashcards.Should().HaveCount(2);

        // Verify reversed swapping of terms, definitions, and languages for card 1
        var card1Dto = session.Flashcards.First(c => c.Id == _card1.Id.Value);
        card1Dto.Term.Should().Be(_card1.Definition);        // Swapped to "Яблуко"
        card1Dto.Definition.Should().Be(_card1.Term);        // Swapped to "Apple"
        card1Dto.FromLang.Should().Be(_testSet.ToLang);      // Swapped to "uk"
        card1Dto.ToLang.Should().Be(_testSet.FromLang);      // Swapped to "en"
        card1Dto.CardActivityType.Should().Be(PracticeActivityType.Review);
        card1Dto.Options.Should().BeNull();

        // Verify reversed swapping for card 2
        var card2Dto = session.Flashcards.First(c => c.Id == _card2.Id.Value);
        card2Dto.Term.Should().Be(_card2.Definition);        // Swapped to "Книга"
        card2Dto.Definition.Should().Be(_card2.Term);        // Swapped to "Book"
        card2Dto.FromLang.Should().Be(_testSet.ToLang);      // Swapped to "uk"
        card2Dto.ToLang.Should().Be(_testSet.FromLang);      // Swapped to "en"
        card2Dto.CardActivityType.Should().Be(PracticeActivityType.Review);
        card2Dto.Options.Should().BeNull();
    }

    [Fact]
    public async Task ShouldStartPracticeSessionWithQuizOptionsWhenUnlocked()
    {
        // Arrange: Add a 3rd and 4th card, set progress to 0.10 (Quiz requirement)
        var card3 = Flashcard.New("Cat", "Кіт", _testSet.Id);
        var card4 = Flashcard.New("Sun", "Сонце", _testSet.Id);
        await Context.Flashcards.AddRangeAsync(card3, card4);
        await Context.SaveChangesAsync();

        var p1 = FlashcardProgress.Create(_card1.Id);
        var p2 = FlashcardProgress.Create(_card2.Id);
        var p3 = FlashcardProgress.Create(card3.Id);
        var p4 = FlashcardProgress.Create(card4.Id);
        p1.ApplyPracticeResult(PracticeActivityType.Review, true, DateTime.UtcNow); // 0.10
        p2.ApplyPracticeResult(PracticeActivityType.Review, true, DateTime.UtcNow); // 0.10
        p3.ApplyPracticeResult(PracticeActivityType.Review, true, DateTime.UtcNow); // 0.10
        p4.ApplyPracticeResult(PracticeActivityType.Review, true, DateTime.UtcNow); // 0.10

        await Context.FlashcardProgresses.AddRangeAsync(p1, p2, p3, p4);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act: Request Quiz mode session
        var response = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/sessions?mode=2&isReversed=false", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await response.Content.ReadFromJsonAsync<PracticeSessionDto>();
        session.Should().NotBeNull();
        session.SelectedActivity.Should().Be(PracticeActivityType.Quiz);
        session.Flashcards.Should().HaveCount(4);

        var expectedCards = new[] { _card1, _card2, card3, card4 };
        foreach (var expectedCard in expectedCards)
        {
            var cardDto = session.Flashcards.FirstOrDefault(c => c.Id == expectedCard.Id.Value);
            cardDto.Should().NotBeNull();
            cardDto.Term.Should().Be(expectedCard.Term);
            cardDto.Definition.Should().Be(expectedCard.Definition);
            cardDto.FromLang.Should().Be(_testSet.FromLang);
            cardDto.ToLang.Should().Be(_testSet.ToLang);
            cardDto.CardActivityType.Should().Be(PracticeActivityType.Quiz);
            cardDto.Options.Should().NotBeNull();
            cardDto.Options.Should().HaveCount(4);
            cardDto.Options.Should().Contain(expectedCard.Definition);
            // All 4 options must be distinct
            cardDto.Options.Distinct().Should().HaveCount(4);
        }
    }

    [Fact]
    public async Task ShouldReturnConflictWhenRequestedModeIsLockedDueToLowProgress()
    {
        // Act: Request Writing mode (requires 0.50) when set progress is 0.0
        var response = await Client.PostAsync($"api/sets/{_testSet.Id.Value}/sessions?mode=4", null);

        // Assert: 409 Conflict
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
        var errorMessage = await response.Content.ReadAsStringAsync();
        errorMessage.Should().NotBeNullOrWhiteSpace();
    }

    [Fact]
    public async Task ShouldStartPracticeSessionUsingPagination()
    {
        // Act: Request Review session with ?page=1&pageSize=2
        var response = await Client.PostAsync(
            $"api/sets/{_testSet.Id.Value}/sessions?mode=1&page=1&pageSize=2",
            null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.OK);
        var session = await response.Content.ReadFromJsonAsync<PracticeSessionDto>();
        session.Should().NotBeNull();
        session.SelectedActivity.Should().Be(PracticeActivityType.Review);
        session.Flashcards.Should().HaveCount(2);

        var card1Dto = session.Flashcards.FirstOrDefault(c => c.Id == _card1.Id.Value);
        card1Dto.Should().NotBeNull();
        card1Dto.Term.Should().Be(_card1.Term);
        card1Dto.Definition.Should().Be(_card1.Definition);
        card1Dto.FromLang.Should().Be(_testSet.FromLang);
        card1Dto.ToLang.Should().Be(_testSet.ToLang);
        card1Dto.CardActivityType.Should().Be(PracticeActivityType.Review);

        var card2Dto = session.Flashcards.FirstOrDefault(c => c.Id == _card2.Id.Value);
        card2Dto.Should().NotBeNull();
        card2Dto.Term.Should().Be(_card2.Term);
        card2Dto.Definition.Should().Be(_card2.Definition);
        card2Dto.FromLang.Should().Be(_testSet.FromLang);
        card2Dto.ToLang.Should().Be(_testSet.ToLang);
        card2Dto.CardActivityType.Should().Be(PracticeActivityType.Review);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenStartingSessionForNonExistentSet()
    {
        // Act
        var response = await Client.PostAsync("api/sets/999999/sessions", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldReturnBadRequestWhenStartingSessionForEmptySet()
    {
        // Arrange - create empty set with no flashcards
        var emptySet = SetsTestData.SecondTestSet();
        await Context.Sets.AddAsync(emptySet);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act
        var response = await Client.PostAsync($"api/sets/{emptySet.Id.Value}/sessions", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenResettingProgressForNonExistentSet()
    {
        // Act
        var response = await Client.PostAsync("api/sets/999999/progress/reset", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenMarkingNonExistentFlashcardMastered()
    {
        // Act
        var response = await Client.PostAsync("api/flashcards/999999/mark-mastered", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
