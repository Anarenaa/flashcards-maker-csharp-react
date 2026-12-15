import type { EntityId, PageSize, SetsFiltersState } from "../types/models";

export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },
  users: {
    all: ["users"] as const,
    me: ["users", "me"] as const,
    detail: (id?: EntityId) => ["users", "detail", id] as const,
  },
  categories: {
    all: ["categories"] as const,
  },
  sets: {
    all: ["sets"] as const,
    types: ["sets", "types"] as const,
    list: (
      endpoint: string,
      filters: Partial<SetsFiltersState>,
      page: number,
    ) => ["sets", "list", endpoint, filters, page] as const,
    paginated: (endpoint: string, page: number) =>
      ["sets", "paginated", endpoint, page] as const,
    details: () => ["sets", "detail"] as const,
    detail: (endpoint: string, setId?: EntityId) =>
      ["sets", "detail", endpoint, setId] as const,
    progressAll: (setId?: EntityId) => ["sets", "progress", setId] as const,
    progress: (setId: EntityId | undefined, flashcardIds: number[]) =>
      ["sets", "progress", setId, flashcardIds] as const,
  },
  flashcards: {
    all: ["flashcards"] as const,
    bySet: (setId?: EntityId) => ["flashcards", setId] as const,
    list: (setId: EntityId | undefined, page: number, pageSize: PageSize) =>
      ["flashcards", setId, page, pageSize] as const,
    contexts: (setId?: EntityId, cardId?: EntityId) =>
      ["flashcards", "contexts", setId, cardId] as const,
  },
  practice: {
    limits: ["practice", "limits"] as const,
    session: (
      setId: EntityId | undefined,
      mode: number,
      isReversed: boolean,
      cardIdsKey: string,
    ) => ["practice", "session", setId, mode, isReversed, cardIdsKey] as const,
  },
};
