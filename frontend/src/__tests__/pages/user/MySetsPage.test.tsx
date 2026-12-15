import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MySetsPage from "../../../pages/user/MySetsPage";

interface MockSetsPageLayoutProps {
  extraCard?: ReactNode;
  endpoint?: string;
  isMine?: boolean;
}

interface MockSetFormProps {
  isOpen?: boolean;
}

vi.mock("../../../components/layouts/SetsPageLayout", () => ({
  default: ({ extraCard, endpoint, isMine }: MockSetsPageLayoutProps) => (
    <div data-testid="layout" data-endpoint={endpoint} data-is-mine={isMine}>
      {extraCard}
    </div>
  ),
}));

vi.mock("../../../features/sets/forms/SetForm", () => ({
  default: ({ isOpen }: MockSetFormProps) =>
    isOpen ? <div role="dialog">SetForm Mock</div> : null,
}));

it("renders SetsPageLayout with endpoint='/my-sets' and isMine=true", () => {
  render(<MySetsPage />);
  const layout = screen.getByTestId("layout");

  expect(layout).toHaveAttribute("data-endpoint", "/my-sets");
  expect(layout).toHaveAttribute("data-is-mine", "true");
});

it("opens SetForm when clicking on 'Створити новий сет' button", async () => {
  const user = userEvent.setup();
  render(<MySetsPage />);

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  await user.click(screen.getByRole("button", { name: /Створити новий сет/i }));

  expect(screen.getByRole("dialog")).toHaveTextContent("SetForm Mock");
});
