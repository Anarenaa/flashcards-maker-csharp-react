import "@testing-library/jest-dom";
import type { ReactElement } from "react";
import { beforeAll, afterEach, afterAll } from "vitest";
import { setupServer } from "msw/node";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render } from "@testing-library/react";
import { BrowserRouter } from "react-router";

export const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

export function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        staleTime: 0,
        gcTime: 0,
      },
    },
  });
}

interface RenderWithProvidersOptions {
  queryClient?: QueryClient;
}

// Wraps a component in the same providers used in the real app.
export function renderWithProviders(
  ui: ReactElement,
  { queryClient = createTestQueryClient() }: RenderWithProvidersOptions = {},
) {
  return {
    ...render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>{ui}</BrowserRouter>
      </QueryClientProvider>,
    ),
    queryClient,
  };
}
