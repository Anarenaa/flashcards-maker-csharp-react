import type { ReactElement } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { server } from "../../../../setupTests";
import AddCategoryForm from "../../../../features/sets/forms/AddCategoryForm";

const renderWithProviders = (ui: ReactElement) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>,
  );
};

vi.mock("../../../../hooks/useCategories", () => ({
  useCategories: () => [
    { id: 10, name: "Програмування" },
    { id: 20, name: "Мови" },
  ],
}));

it("renders categories select and disabled submit button initially", () => {
  renderWithProviders(
    <AddCategoryForm isOpen={true} onClose={vi.fn()} setId={1} />,
  );

  expect(
    screen.getByRole("combobox", { name: "Оберіть категорію" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Зберегти" })).toBeDisabled();
});

it("enables submit when a category is selected and sends POST request", async () => {
  const user = userEvent.setup();
  const mockOnClose = vi.fn();
  renderWithProviders(
    <AddCategoryForm isOpen={true} onClose={mockOnClose} setId={1} />,
  );

  const select = screen.getByRole("combobox", { name: "Оберіть категорію" });
  const submitBtn = screen.getByRole("button", { name: "Зберегти" });

  let apiCalled = false;
  server.use(
    http.post("*/api/my-sets/1/add-category", ({ request }) => {
      const url = new URL(request.url);
      if (url.searchParams.get("categoryId") === "10") {
        apiCalled = true;
      }
      return HttpResponse.json({ success: true }, { status: 200 });
    }),
  );

  await user.selectOptions(select, "10");
  expect(submitBtn).toBeEnabled();

  await user.click(submitBtn);

  await waitFor(() => {
    expect(apiCalled).toBe(true);
    expect(mockOnClose).toHaveBeenCalled();
  });
});
