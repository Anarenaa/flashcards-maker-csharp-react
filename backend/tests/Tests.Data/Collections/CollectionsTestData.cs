using Domain.Collections;

namespace Tests.Data.Collections;

public static class CollectionsTestData
{
    public static Collection FirstTestCollection() => Collection.New("French Learning Path", "All sets for learning French from scratch");
    public static Collection SecondTestCollection() => Collection.New("German Basics", "Vocabulary and grammar sets for German");
}
