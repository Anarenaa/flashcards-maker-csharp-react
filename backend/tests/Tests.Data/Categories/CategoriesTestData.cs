using Domain.Categories;

namespace Tests.Data.Categories;

public static class CategoriesTestData
{
    public static Category FirstTestCategory() => Category.New("English Grammar");
    public static Category SecondTestCategory() => Category.New("Spanish Vocabulary");
    public static Category ThirdTestCategory() => Category.New("Programming");
}
