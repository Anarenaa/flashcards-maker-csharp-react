export const queryKeys = {
  auth: {
    me: ["auth", "me"],
  },
  users: {
    all: ["users"],
    me: ["users", "me"],
    detail: (id) => ["users", "detail", id],
  },
  categories: {
    all: ["categories"],
  },
  sets: {
    all: ["sets"],
    types: ["sets", "types"],
    list: (endpoint, filters, page) => [
      "sets",
      "list",
      endpoint,
      filters,
      page,
    ],
    paginated: (endpoint, page) => ["sets", "paginated", endpoint, page],
    details: () => ["sets", "detail"],
    detail: (endpoint, setId) => ["sets", "detail", endpoint, setId],
    progressAll: (setId) => ["sets", "progress", setId],
    progress: (setId, flashcardIds) => [
      "sets",
      "progress",
      setId,
      flashcardIds,
    ],
  },
  flashcards: {
    all: ["flashcards"],
    bySet: (setId) => ["flashcards", setId],
    list: (setId, page, pageSize) => ["flashcards", setId, page, pageSize],
    contexts: (setId, cardId) => ["flashcards", "contexts", setId, cardId],
  },
  practice: {
    limits: ["practice", "limits"],
    session: (setId, mode, isReversed, cardIdsKey) => [
      "practice",
      "session",
      setId,
      mode,
      isReversed,
      cardIdsKey,
    ],
  },
};
