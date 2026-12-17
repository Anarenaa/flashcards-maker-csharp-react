import { render, screen } from "@testing-library/react";
import ExploreSetsPage from "../../../pages/user/ExploreSetsPage";

// Test ExploreSetsPage in isolation: replace the real SetsPageView with a stub
// that records the props it received. SetsPageView itself is covered in SetsPageView.test.tsx.
vi.mock("../../../features/sets/SetsPageView", () => ({
  default: (props: Record<string, unknown>) => (
    <div data-testid="layout" data-props={JSON.stringify(props)} />
  ),
}));

it("renders SetsPageView with endpoint='/sets' and default isMine", () => {
  render(<ExploreSetsPage />);
  const layout = screen.getByTestId("layout");
  const props = JSON.parse(layout.dataset.props ?? "{}") as {
    endpoint?: string;
    isMine?: boolean;
  };

  expect(props.endpoint).toBe("/sets");
  expect(props.isMine).toBeUndefined();
});
