using FluentValidation;

namespace Application.Collections.Commands;

public class AddSetToCollectionCommandValidator : AbstractValidator<AddSetToCollectionCommand>
{
    public AddSetToCollectionCommandValidator()
    {
        RuleFor(x => x.CollectionId.Value)
            .GreaterThan(0).WithMessage("Collection ID must be greater than 0.");

        RuleFor(x => x.SetId.Value)
            .GreaterThan(0).WithMessage("Set ID must be greater than 0.");
    }
}
