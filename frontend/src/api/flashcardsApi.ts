import api from "./client";
import type {
  EntityId,
  Flashcard,
  FlashcardContext,
  GeneratedFlashcardDraft,
  PageSize,
  PaginatedResponse,
} from "../types/models";

interface FlashcardPaginationParams {
  page: number;
  pageSize: PageSize;
}

export const flashcardsApi = {
  getBySet: (
    setId: EntityId,
    { page, pageSize }: FlashcardPaginationParams,
  ): Promise<PaginatedResponse<Flashcard>> =>
    api
      .get<PaginatedResponse<Flashcard>>(`sets/${setId}/flashcards`, {
        params: {
          page,
          pageSize: pageSize === "all" ? 0 : pageSize,
        },
      })
      .then((res) => res.data),

  create: (
    setId: EntityId,
    formData: FormData | { term: string; definition: string },
  ): Promise<Flashcard> =>
    api
      .post<Flashcard>(`/sets/${setId}/flashcards`, formData)
      .then((res) => res.data),

  createBatch: (setId: EntityId, cards: GeneratedFlashcardDraft[]) =>
    api.post(`sets/${setId}/flashcards/batch`, cards),

  update: (
    setId: EntityId,
    cardId: EntityId,
    formData: FormData | { term: string; definition: string },
  ) => api.put(`/sets/${setId}/flashcards/${cardId}`, formData),

  remove: (setId: EntityId, cardId: EntityId) =>
    api.delete(`/sets/${setId}/flashcards/${cardId}`),

  getHint: (
    setId: EntityId,
    term: string,
  ): Promise<{ definition?: string } | string> =>
    api
      .post<{ definition?: string } | string>(
        `sets/${setId}/flashcards/hint`,
        null,
        { params: { term } },
      )
      .then((res) => res.data),

  getContexts: (
    setId: EntityId,
    cardId: EntityId,
  ): Promise<FlashcardContext[]> =>
    api
      .get<FlashcardContext[]>(`/sets/${setId}/flashcards/${cardId}/contexts`)
      .then((res) => res.data),

  createContext: (
    setId: EntityId,
    cardId: EntityId,
    formData: FormData | { sentence: string; translation?: string },
  ): Promise<FlashcardContext> =>
    api
      .post<FlashcardContext>(
        `/sets/${setId}/flashcards/${cardId}/contexts`,
        formData,
      )
      .then((res) => res.data),

  updateContext: (
    setId: EntityId,
    cardId: EntityId,
    contextId: EntityId,
    formData: FormData | { sentence: string; translation?: string },
  ): Promise<FlashcardContext> =>
    api
      .put<FlashcardContext>(
        `/sets/${setId}/flashcards/${cardId}/contexts/${contextId}`,
        formData,
      )
      .then((res) => res.data),

  deleteContext: (setId: EntityId, cardId: EntityId, contextId: EntityId) =>
    api.delete(`/sets/${setId}/flashcards/${cardId}/contexts/${contextId}`),

  generateContexts: (
    setId: EntityId,
    cardId: EntityId,
  ): Promise<FlashcardContext[]> =>
    api
      .post<FlashcardContext[]>(
        `/sets/${setId}/flashcards/${cardId}/generate-context`,
      )
      .then((res) => res.data),
};
