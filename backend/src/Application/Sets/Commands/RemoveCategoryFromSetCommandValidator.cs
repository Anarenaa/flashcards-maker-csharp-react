using FluentValidation;

namespace Application.Sets.Commands;

public class RemoveCategoryFromSetCommandValidator : AbstractValidator<RemoveCategoryFromSetCommand>
{
    public RemoveCategoryFromSetCommandValidator()
    {
        RuleFor(x => x.SetId.Value)
            .GreaterThan(0).WithMessage("Set ID must be greater than 0.");

        RuleFor(x => x.CategoryId.Value)
            .GreaterThan(0).WithMessage("Category ID must be greater than 0.");
    }
}
