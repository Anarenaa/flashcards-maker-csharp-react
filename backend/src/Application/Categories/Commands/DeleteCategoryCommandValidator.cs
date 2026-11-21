using FluentValidation;

namespace Application.Categories.Commands;

public class DeleteCategoryCommandValidator : AbstractValidator<DeleteCategoryCommand>
{
    public DeleteCategoryCommandValidator()
    {
        RuleFor(x => x.CategoryId.Value)
            .GreaterThan(0).WithMessage("Category ID must be greater than 0.");
    }
}
