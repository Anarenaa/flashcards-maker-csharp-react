using FluentValidation;

namespace Application.Collections.Commands;

public class UpdateCollectionCommandValidator : AbstractValidator<UpdateCollectionCommand>
{
    public UpdateCollectionCommandValidator()
    {
        RuleFor(x => x.CollectionId.Value)
            .GreaterThan(0).WithMessage("Collection ID must be greater than 0.");

        RuleFor(x => x.Name)
            .NotEmpty().WithMessage("Collection name is required.")
            .Length(5, 255).WithMessage("Collection name must be between 5 and 255 characters.");

        RuleFor(x => x.Description)
            .MaximumLength(500).WithMessage("Description cannot exceed 500 characters.");
    }
}
