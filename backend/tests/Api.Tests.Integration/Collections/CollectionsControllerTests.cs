using System.Net;
using System.Net.Http.Json;
using Application.Common.Dtos;
using Application.Common.Models;
using Domain.Collections;
using Domain.Sets;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Tests.Common;
using Tests.Data.Collections;
using Tests.Data.Sets;
using Xunit;

namespace Api.Tests.Integration.Collections;

public class CollectionsControllerTests : BaseIntegrationTest, IAsyncLifetime
{
    private readonly Collection _firstCollection;
    private readonly Collection _secondCollection;
    private readonly string _collectionsRoute = "api/collections";

    public CollectionsControllerTests(IntegrationTestWebFactory factory) : base(factory)
    {
        _firstCollection = CollectionsTestData.FirstTestCollection();
        _secondCollection = CollectionsTestData.SecondTestCollection();
    }

    public async Task InitializeAsync()
    {
        await Context.CollectionSets.ExecuteDeleteAsync();
        await Context.Collections.ExecuteDeleteAsync();
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();

        await Context.Collections.AddAsync(_secondCollection);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();
    }

    public async Task DisposeAsync()
    {
        await Context.CollectionSets.ExecuteDeleteAsync();
        await Context.Collections.ExecuteDeleteAsync();
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();
    }

    [Fact]
    public async Task ShouldCreateCollection()
    {
        // Arrange
        var request = new CreateCollectionDto(_firstCollection.Name, _firstCollection.Description);

        // Act
        var response = await Client.PostAsJsonAsync(_collectionsRoute, request);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.Created);

        var dto = await response.Content.ReadFromJsonAsync<CollectionDto>();
        dto.Should().NotBeNull();
        dto!.Id.Should().BeGreaterThan(0);
        dto.Name.Should().Be(_firstCollection.Name);
        dto.Description.Should().Be(_firstCollection.Description);

        var dbCollection = await Context.Collections.FirstOrDefaultAsync(c => c.Id == new CollectionId(dto.Id));
        dbCollection.Should().NotBeNull();
        dbCollection!.Name.Should().Be(_firstCollection.Name);
    }

    [Fact]
    public async Task ShouldReturnConflictWhenCollectionNameAlreadyExists()
    {
        // Arrange
        var request = new CreateCollectionDto(_secondCollection.Name, "Duplicate");

        // Act
        var response = await Client.PostAsJsonAsync(_collectionsRoute, request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task ShouldReturnBadRequestWhenCollectionNameIsInvalid()
    {
        // Arrange - less than 5 characters
        var request = new CreateCollectionDto("Test");

        // Act
        var response = await Client.PostAsJsonAsync(_collectionsRoute, request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task ShouldGetCollectionById()
    {
        // Act
        var response = await Client.GetAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var dto = await response.Content.ReadFromJsonAsync<CollectionDto>();
        dto.Should().NotBeNull();
        dto!.Id.Should().Be(_secondCollection.Id.Value);
        dto.Name.Should().Be(_secondCollection.Name);
        dto.SetsCount.Should().Be(0);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenCollectionDoesNotExist()
    {
        // Act
        var response = await Client.GetAsync($"{_collectionsRoute}/999999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldGetAllCollections()
    {
        // Arrange
        await Context.Collections.AddAsync(_firstCollection);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act
        var response = await Client.GetAsync(_collectionsRoute);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var list = await response.Content.ReadFromJsonAsync<IReadOnlyList<CollectionDto>>();
        list.Should().NotBeNull();
        list.Should().HaveCount(2);
        list!.Select(c => c.Name).Should().Contain([_firstCollection.Name, _secondCollection.Name]);
    }

    [Fact]
    public async Task ShouldUpdateCollection()
    {
        // Arrange
        var request = new UpdateCollectionDto("Updated German Master", "New description");

        // Act
        var response = await Client.PutAsJsonAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}", request);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var dto = await response.Content.ReadFromJsonAsync<CollectionDto>();
        dto.Should().NotBeNull();
        dto!.Name.Should().Be("Updated German Master");
        dto.Description.Should().Be("New description");

        var dbCollection = await Context.Collections.FirstOrDefaultAsync(c => c.Id == _secondCollection.Id);
        dbCollection.Should().NotBeNull();
        dbCollection!.Name.Should().Be("Updated German Master");
        dbCollection.UpdatedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task ShouldDeleteCollection()
    {
        // Act
        var response = await Client.DeleteAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();

        var dbCollection = await Context.Collections.FirstOrDefaultAsync(c => c.Id == _secondCollection.Id);
        dbCollection.Should().BeNull();
    }

    [Fact]
    public async Task ShouldAddSetToCollectionSuccessfully()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - Add set to collection
        var response = await Client.PostAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets/{set.Id.Value}", null);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        // Verify link in DB
        var link = await Context.CollectionSets.FirstOrDefaultAsync(cs => cs.CollectionId == _secondCollection.Id && cs.SetId == set.Id);
        link.Should().NotBeNull();

        // Verify via GetCollectionById
        var detailResponse = await Client.GetAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}");
        var collectionDto = await detailResponse.Content.ReadFromJsonAsync<CollectionDto>();
        collectionDto.Should().NotBeNull();
        collectionDto!.SetsCount.Should().Be(1);

        // Verify via GetSets with collectionId filter
        var setsResponse = await Client.GetAsync($"api/sets?collectionId={_secondCollection.Id.Value}");
        setsResponse.IsSuccessStatusCode.Should().BeTrue();
        var pagedSets = await setsResponse.Content.ReadFromJsonAsync<PagedResult<SetDto>>();
        pagedSets.Should().NotBeNull();
        pagedSets!.TotalCount.Should().Be(1);
        pagedSets.Items.Should().ContainSingle(s => s.Id == set.Id.Value);

        // Verify via GetSetsByCollection endpoint: GET /api/collections/{id}/sets
        var collectionSetsResponse = await Client.GetAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets");
        collectionSetsResponse.IsSuccessStatusCode.Should().BeTrue();
        var collectionPagedSets = await collectionSetsResponse.Content.ReadFromJsonAsync<PagedResult<SetDto>>();
        collectionPagedSets.Should().NotBeNull();
        collectionPagedSets!.TotalCount.Should().Be(1);
        collectionPagedSets.Items.Should().ContainSingle(s => s.Id == set.Id.Value);
    }

    [Fact]
    public async Task ShouldReturnConflictWhenAddingAlreadyAssociatedSetToCollection()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();

        var link = CollectionSet.New(_secondCollection.Id, set.Id);
        await Context.CollectionSets.AddAsync(link);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - try adding the same set again
        var response = await Client.PostAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets/{set.Id.Value}", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenAddingNonExistentSetToCollection()
    {
        // Act - try adding non-existent set 999999
        var response = await Client.PostAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets/999999", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldRemoveSetFromCollectionSuccessfully()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();

        var link = CollectionSet.New(_secondCollection.Id, set.Id);
        await Context.CollectionSets.AddAsync(link);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - Remove set from collection
        var response = await Client.DeleteAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets/{set.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var linkAfterRemove = await Context.CollectionSets.FirstOrDefaultAsync(cs => cs.CollectionId == _secondCollection.Id && cs.SetId == set.Id);
        linkAfterRemove.Should().BeNull();
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenRemovingSetNotInCollection()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - try removing set that is NOT in collection
        var response = await Client.DeleteAsync($"{_collectionsRoute}/{_secondCollection.Id.Value}/sets/{set.Id.Value}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
