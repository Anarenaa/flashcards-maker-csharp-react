using Domain.Categories;
using Domain.Flashcards;

namespace Domain.Sets;

public class Set
{
    public SetId Id { get; private set; }
    public string Name { get; private set; }
    public string? Description { get; private set; }
    public SetType Type { get; private set; }
    public string FromLang { get; private set; }
    public string ToLang { get; private set; }
    public bool IsPublic { get; private set; }
    public bool IsGenerated { get; private set; }
    
    public DateTime CreatedAt { get; }
    public DateTime? UpdatedAt { get; private set; }

    public List<Flashcard> Flashcards { get; private set; } = [];
    public ICollection<SetCategory> SetCategories { get; private set; } = new List<SetCategory>();
    public ICollection<CollectionSet> CollectionSets { get; private set; } = new List<CollectionSet>();

    private Set(SetId id, string name, string? description, SetType type, string fromLang, string toLang, bool isPublic, bool isGenerated, DateTime createdAt, DateTime? updatedAt)
    {
        Id = id;
        Name = name;
        Description = description;
        Type = type;
        FromLang = fromLang;
        ToLang = toLang;
        IsPublic = isPublic;
        IsGenerated = isGenerated;
        CreatedAt = createdAt;
        UpdatedAt = updatedAt;
    }
    
    public static Set New(string name, string? description, SetType type, string fromLang, string toLang, bool isPublic = true) 
            => new(SetId.Empty(), name, description, type, fromLang, toLang, isPublic, isGenerated: false, DateTime.UtcNow, null);

    public static Set NewFromAiDraft(
        string name, 
        string? description, 
        SetType type, 
        string fromLang, 
        string toLang, 
        bool isPublic, 
        IEnumerable<(string Term, string Definition)> flashcards)
    {
        var set = new Set(SetId.Empty(), name, description, type, fromLang, toLang, isPublic, isGenerated: true, DateTime.UtcNow, null);
        set.AddFlashcards(flashcards);
        return set;
    }

    public void AddFlashcards(IEnumerable<(string Term, string Definition)> flashcards)
    {
        Flashcards.AddRange(flashcards.Select(f => Flashcard.New(f.Term, f.Definition, Id)));
    }
    
    public void UpdateDetails(string name, string? description, SetType type, string fromLang, string toLang, bool isPublic)
    {
        Name = name;
        Description = description;
        Type = type;
        FromLang = fromLang;
        ToLang = toLang;
        IsPublic = isPublic;
        UpdatedAt = DateTime.UtcNow;
    }

    public bool HasCategory(CategoryId categoryId)
        => SetCategories.Any(sc => sc.CategoryId == categoryId);

    public void AddCategory(CategoryId categoryId)
    {
        if (!HasCategory(categoryId))
        {
            SetCategories.Add(SetCategory.New(Id, categoryId));
            UpdatedAt = DateTime.UtcNow;
        }
    }

    public void RemoveCategory(CategoryId categoryId)
    {
        var existing = SetCategories.FirstOrDefault(sc => sc.CategoryId == categoryId);
        if (existing is not null)
        {
            SetCategories.Remove(existing);
            UpdatedAt = DateTime.UtcNow;
        }
    }
}
