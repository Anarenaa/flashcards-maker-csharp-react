using System.Net;
using System.Net.Http.Json;
using Application.Common.Dtos;
using Application.Common.Models;
using Domain.Categories;
using Domain.Sets;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Tests.Common;
using Tests.Data.Categories;
using Tests.Data.Sets;
using Xunit;

namespace Api.Tests.Integration.Categories;

public class CategoriesControllerTests : BaseIntegrationTest, IAsyncLifetime
{
    private readonly Category _firstCategory;
    private readonly Category _secondCategory;
    private readonly string _categoriesRoute = "api/categories";
    private readonly string _setsRoute = "api/sets";

    public CategoriesControllerTests(IntegrationTestWebFactory factory) : base(factory)
    {
        _firstCategory = CategoriesTestData.FirstTestCategory();
        _secondCategory = CategoriesTestData.SecondTestCategory();
    }

    public async Task InitializeAsync()
    {
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();

        await Context.Categories.AddAsync(_secondCategory);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();
    }

    public async Task DisposeAsync()
    {
        await Context.SetCategories.ExecuteDeleteAsync();
        await Context.Categories.ExecuteDeleteAsync();
        await Context.Flashcards.ExecuteDeleteAsync();
        await Context.Sets.ExecuteDeleteAsync();
        Context.ChangeTracker.Clear();
    }

    [Fact]
    public async Task ShouldCreateCategory()
    {
        // Arrange
        var request = new CreateCategoryDto(_firstCategory.Name);

        // Act
        var response = await Client.PostAsJsonAsync(_categoriesRoute, request);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.Created);

        var dto = await response.Content.ReadFromJsonAsync<CategoryDto>();
        dto.Should().NotBeNull();
        dto!.Id.Should().BeGreaterThan(0);
        dto.Name.Should().Be(_firstCategory.Name);

        var dbCategory = await Context.Categories.FirstOrDefaultAsync(c => c.Id == new CategoryId(dto.Id));
        dbCategory.Should().NotBeNull();
        dbCategory!.Name.Should().Be(_firstCategory.Name);
    }

    [Fact]
    public async Task ShouldReturnConflictWhenCategoryNameAlreadyExists()
    {
        // Arrange
        var request = new CreateCategoryDto(_secondCategory.Name);

        // Act
        var response = await Client.PostAsJsonAsync(_categoriesRoute, request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task ShouldReturnBadRequestWhenCategoryNameIsInvalid()
    {
        // Arrange
        var request = new CreateCategoryDto("");

        // Act
        var response = await Client.PostAsJsonAsync(_categoriesRoute, request);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
    }

    [Fact]
    public async Task ShouldGetCategoryById()
    {
        // Act
        var response = await Client.GetAsync($"{_categoriesRoute}/{_secondCategory.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var dto = await response.Content.ReadFromJsonAsync<CategoryDto>();
        dto.Should().NotBeNull();
        dto!.Id.Should().Be(_secondCategory.Id.Value);
        dto.Name.Should().Be(_secondCategory.Name);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenCategoryDoesNotExist()
    {
        // Act
        var response = await Client.GetAsync($"{_categoriesRoute}/999999");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldGetAllCategories()
    {
        // Arrange
        await Context.Categories.AddAsync(_firstCategory);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act
        var response = await Client.GetAsync(_categoriesRoute);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var list = await response.Content.ReadFromJsonAsync<IReadOnlyList<CategoryDto>>();
        list.Should().NotBeNull();
        list.Should().HaveCount(2);
        list!.Select(c => c.Name).Should().Contain([_firstCategory.Name, _secondCategory.Name]);
    }

    [Fact]
    public async Task ShouldUpdateCategory()
    {
        // Arrange
        var request = new UpdateCategoryDto("Updated Spanish");

        // Act
        var response = await Client.PutAsJsonAsync($"{_categoriesRoute}/{_secondCategory.Id.Value}", request);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        var dto = await response.Content.ReadFromJsonAsync<CategoryDto>();
        dto.Should().NotBeNull();
        dto!.Name.Should().Be("Updated Spanish");

        var dbCategory = await Context.Categories.FirstOrDefaultAsync(c => c.Id == _secondCategory.Id);
        dbCategory.Should().NotBeNull();
        dbCategory!.Name.Should().Be("Updated Spanish");
        dbCategory.UpdatedAt.Should().NotBeNull();
    }

    [Fact]
    public async Task ShouldDeleteCategory()
    {
        // Act
        var response = await Client.DeleteAsync($"{_categoriesRoute}/{_secondCategory.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();

        var dbCategory = await Context.Categories.FirstOrDefaultAsync(c => c.Id == _secondCategory.Id);
        dbCategory.Should().BeNull();
    }

    [Fact]
    public async Task ShouldAddCategoryToSetSuccessfully()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - Add category to set
        var response = await Client.PostAsync($"{_setsRoute}/{set.Id.Value}/categories/{_secondCategory.Id.Value}", null);

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        // Verify set category link in DB
        var link = await Context.SetCategories.FirstOrDefaultAsync(sc => sc.SetId == set.Id && sc.CategoryId == _secondCategory.Id);
        link.Should().NotBeNull();
    }

    [Fact]
    public async Task ShouldReturnConflictWhenAddingAlreadyAssociatedCategoryToSet()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();

        var link = SetCategory.New(set.Id, _secondCategory.Id);
        await Context.SetCategories.AddAsync(link);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - try adding the same category again
        var response = await Client.PostAsync($"{_setsRoute}/{set.Id.Value}/categories/{_secondCategory.Id.Value}", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenAddingNonExistentCategoryToSet()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - try adding non-existent category 999999
        var response = await Client.PostAsync($"{_setsRoute}/{set.Id.Value}/categories/999999", null);

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ShouldRemoveCategoryFromSetSuccessfully()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();

        var link = SetCategory.New(set.Id, _secondCategory.Id);
        await Context.SetCategories.AddAsync(link);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - Remove category from set
        var response = await Client.DeleteAsync($"{_setsRoute}/{set.Id.Value}/categories/{_secondCategory.Id.Value}");

        // Assert
        response.IsSuccessStatusCode.Should().BeTrue();
        response.StatusCode.Should().Be(HttpStatusCode.OK);

        var linkAfterRemove = await Context.SetCategories.FirstOrDefaultAsync(sc => sc.SetId == set.Id && sc.CategoryId == _secondCategory.Id);
        linkAfterRemove.Should().BeNull();
    }

    [Fact]
    public async Task ShouldReturnNotFoundWhenRemovingCategoryNotInSet()
    {
        // Arrange
        var set = SetsTestData.FirstTestSet();
        await Context.Sets.AddAsync(set);
        await Context.SaveChangesAsync();
        Context.ChangeTracker.Clear();

        // Act - try removing category that is NOT in set
        var response = await Client.DeleteAsync($"{_setsRoute}/{set.Id.Value}/categories/{_secondCategory.Id.Value}");

        // Assert
        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }
}
