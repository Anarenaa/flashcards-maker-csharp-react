import { render, screen } from "@testing-library/react";
import ExploreSetsPage from "../../../pages/user/ExploreSetsPage";

// Test ExploreSetsPage in isolation: replace the real SetsPageLayout (with
// hooks, MSW requests, etc.) with a stub that just records the props
// it received in a data-attribute (from the real SetsPageLayout component).
// We only need to check that ExploreSetsPage passes the correct endpoint/isMine
// — not how SetsPageLayout itself works (that's already covered in SetsPageLayout.test.jsx).
vi.mock("../../../components/layouts/SetsPageLayout", () => ({
  default: (props: Record<string, unknown>) => (
    <div data-testid="layout" data-props={JSON.stringify(props)} />
  ),
}));

it("renders SetsPageLayout with endpoint='/sets' and isMine=false", () => {
  render(<ExploreSetsPage />);
  const layout = screen.getByTestId("layout");
  const props = JSON.parse(layout.dataset.props ?? "{}") as {
    endpoint?: string;
    isMine?: boolean;
  };

  expect(props.endpoint).toBe("/sets");
  expect(props.isMine).toBe(false);
});
