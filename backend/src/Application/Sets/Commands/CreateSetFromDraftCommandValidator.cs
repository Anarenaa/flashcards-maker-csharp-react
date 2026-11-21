using FluentValidation;

namespace Application.Sets.Commands;

public class CreateSetFromDraftCommandValidator : AbstractValidator<CreateSetFromDraftCommand>
{
    public CreateSetFromDraftCommandValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Name is required.")
            .Length(3, 255).WithMessage("Name must be between 3 and 255 characters.");

        RuleFor(x => x.Description)
            .MaximumLength(500).WithMessage("Description cannot exceed 500 characters.");

        RuleFor(x => x.FromLang)
            .NotEmpty().WithMessage("From language is required.")
            .Length(2).WithMessage("From language must be a 2-character ISO code.");

        RuleFor(x => x.ToLang)
            .NotEmpty().WithMessage("To language is required.")
            .Length(2).WithMessage("To language must be a 2-character ISO code.");

        RuleFor(x => x.Flashcards)
            .NotEmpty().WithMessage("At least one flashcard is required to create a set from draft.");

        RuleForEach(x => x.Flashcards).ChildRules(card =>
        {
            card.RuleFor(c => c.Term)
                .NotEmpty().WithMessage("Flashcard term is required.")
                .MaximumLength(500).WithMessage("Flashcard term cannot exceed 500 characters.");

            card.RuleFor(c => c.Definition)
                .NotEmpty().WithMessage("Flashcard definition is required.")
                .MaximumLength(2000).WithMessage("Flashcard definition cannot exceed 2000 characters.");
        });
    }
}
