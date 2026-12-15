import { waitFor, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { server, renderWithProviders } from "../../../setupTests";
import SetsPageLayout from "../../../components/layouts/SetsPageLayout";

vi.mock("../../../features/sets/SetCard", () => ({
  default: ({ set }: { set: { name: string } }) => (
    <article>{set.name}</article>
  ),
}));

const mockSetsResponse = (overrides: Record<string, unknown> = {}) => ({
  items: [{ id: 1, name: "German A1" }],
  currentPage: 1,
  totalItems: 1,
  startItem: 1,
  endItem: 1,
  hasPreviousPage: false,
  hasNextPage: false,
  ...overrides,
});

function setupDefaultHandlers(endpoint = "/sets") {
  server.use(
    http.get("*/api/categories", () =>
      HttpResponse.json([{ id: 1, name: "Household" }]),
    ),
    http.get("*/api/sets/types", () =>
      HttpResponse.json([{ id: 0, name: "Words" }]),
    ),
    http.get(`*/api${endpoint}`, () => HttpResponse.json(mockSetsResponse())),
  );
}

describe("SetsPageLayout — Main page (isMine=false)", () => {
  beforeEach(() => setupDefaultHandlers("/sets"));

  it("loads and displays the list of sets", async () => {
    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
      />,
    );

    expect(screen.getByText("Loading sets...")).toBeInTheDocument();
    expect(await screen.findByText("German A1")).toBeInTheDocument();
  });

  it("does not fire an extra request while typing without submit", async () => {
    const user = userEvent.setup();
    let searchRequests = 0;
    server.use(
      http.get("*/api/sets", ({ request }) => {
        const url = new URL(request.url);
        if (url.searchParams.get("searchText")) searchRequests += 1;
        return HttpResponse.json(mockSetsResponse());
      }),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
      />,
    );
    await screen.findByText("German A1");

    await user.type(screen.getByPlaceholderText("Шукати сети..."), "German");

    await new Promise((r) => setTimeout(r, 50));
    expect(searchRequests).toBe(0);
  });

  it("fires exactly one request for the whole word on 'Шукати' click", async () => {
    const user = userEvent.setup();
    const capturedSearchTexts: string[] = [];
    server.use(
      http.get("*/api/sets", ({ request }) => {
        const url = new URL(request.url);
        const searchText = url.searchParams.get("searchText");
        if (searchText) capturedSearchTexts.push(searchText);
        return HttpResponse.json(mockSetsResponse());
      }),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
      />,
    );
    await screen.findByText("German A1");

    await user.type(screen.getByPlaceholderText("Шукати сети..."), "German");
    await user.click(screen.getByRole("button", { name: "Шукати" }));

    await waitFor(() => expect(capturedSearchTexts).toContain("German"));
    expect(capturedSearchTexts).toHaveLength(1);
  });

  it("clicking a progress tab triggers a new request immediately", async () => {
    const user = userEvent.setup();
    const progressRequests: string[] = [];
    server.use(
      http.get("*/api/sets", ({ request }) => {
        const url = new URL(request.url);
        const progress = url.searchParams.get("progress");
        if (progress) progressRequests.push(progress);
        return HttpResponse.json(mockSetsResponse());
      }),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
      />,
    );
    await screen.findByText("German A1");

    await user.click(screen.getByRole("tab", { name: "Вивчені" }));

    await waitFor(() => expect(progressRequests).toContain("completed"));
  });

  it("shows an empty-state message when the list is empty", async () => {
    server.use(
      http.get("*/api/sets", () =>
        HttpResponse.json(mockSetsResponse({ items: [], totalItems: 0 })),
      ),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
        emptyText="Nothing found"
      />,
    );

    expect(await screen.findByText("Nothing found")).toBeInTheDocument();
  });

  it("shows the pagination footer only when totalItems > pageSize", async () => {
    server.use(
      http.get("*/api/sets", () =>
        HttpResponse.json(
          mockSetsResponse({ totalItems: 100, hasNextPage: true }),
        ),
      ),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/sets"
        isMine={false}
        loadingText="Loading sets..."
      />,
    );

    expect(await screen.findByText("Сторінка 1")).toBeInTheDocument();
  });
});

describe("SetsPageLayout — My sets (isMine=true)", () => {
  beforeEach(() => setupDefaultHandlers("/my-sets"));

  it("new user with no filters and no sets sees only the '+' card, no empty message", async () => {
    server.use(
      http.get("*/api/my-sets", () =>
        HttpResponse.json(mockSetsResponse({ items: [], totalItems: 0 })),
      ),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/my-sets"
        isMine={true}
        loadingText="Loading your sets..."
        emptyText="Nothing found"
        extraCard={<button type="button">Створити новий сет</button>}
      />,
    );

    expect(
      await screen.findByRole("button", { name: "Створити новий сет" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Nothing found")).not.toBeInTheDocument();
  });

  it("the same user searching and getting 0 results now sees the empty message", async () => {
    const user = userEvent.setup();
    server.use(
      http.get("*/api/my-sets", ({ request }) => {
        const url = new URL(request.url);
        const hasSearch = !!url.searchParams.get("searchText");
        return HttpResponse.json(
          mockSetsResponse(hasSearch ? { items: [], totalItems: 0 } : {}),
        );
      }),
    );

    renderWithProviders(
      <SetsPageLayout
        endpoint="/my-sets"
        isMine={true}
        loadingText="Loading your sets..."
        emptyText="Nothing found"
        extraCard={<button type="button">Створити новий сет</button>}
      />,
    );

    await screen.findByText("German A1");

    await user.type(
      screen.getByPlaceholderText("Шукати сети..."),
      "nonexistent",
    );
    await user.click(screen.getByRole("button", { name: "Шукати" }));

    expect(await screen.findByText("Nothing found")).toBeInTheDocument();
  });

  it("hides the '+' card when any filter is active (tab or category)", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <SetsPageLayout
        endpoint="/my-sets"
        isMine={true}
        loadingText="Loading your sets..."
        extraCard={<button type="button">Створити новий сет</button>}
      />,
    );
    await screen.findByText("German A1");
    expect(
      screen.getByRole("button", { name: "Створити новий сет" }),
    ).toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Категорія" }),
      "1",
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Створити новий сет" }),
      ).not.toBeInTheDocument();
    });

    await user.selectOptions(
      screen.getByRole("combobox", { name: "Категорія" }),
      "",
    );
    expect(
      await screen.findByRole("button", { name: "Створити новий сет" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "Вивчені" }));

    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Створити новий сет" }),
      ).not.toBeInTheDocument();
    });
  });
});
