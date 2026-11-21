using FluentValidation;

namespace Application.Sets.Commands;

public class AddCategoryToSetCommandValidator : AbstractValidator<AddCategoryToSetCommand>
{
    public AddCategoryToSetCommandValidator()
    {
        RuleFor(x => x.SetId.Value)
            .GreaterThan(0).WithMessage("Set ID must be greater than 0.");

        RuleFor(x => x.CategoryId.Value)
            .GreaterThan(0).WithMessage("Category ID must be greater than 0.");
    }
}
