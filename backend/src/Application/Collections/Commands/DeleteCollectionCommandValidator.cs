using FluentValidation;

namespace Application.Collections.Commands;

public class DeleteCollectionCommandValidator : AbstractValidator<DeleteCollectionCommand>
{
    public DeleteCollectionCommandValidator()
    {
        RuleFor(x => x.CollectionId.Value)
            .GreaterThan(0).WithMessage("Collection ID must be greater than 0.");
    }
}
