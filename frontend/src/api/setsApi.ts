import api from "./client";
import type {
  EntityId,
  FlashcardSet,
  GenerateSetResponse,
  PaginatedResponse,
  PracticeProgressResponse,
  SetTypeOption,
} from "../types/models";

export const setsApi = {
  getList: (
    endpoint: string,
    params?: Record<string, string | number | boolean | undefined>,
    signal?: AbortSignal,
  ): Promise<PaginatedResponse<FlashcardSet>> =>
    api
      .get<PaginatedResponse<FlashcardSet>>(endpoint, { signal, params })
      .then((res) => res.data),

  getDetails: (endpoint: string, setId: EntityId): Promise<FlashcardSet> =>
    api.get<FlashcardSet>(`${endpoint}/${setId}`).then((res) => res.data),

  getTypes: (): Promise<SetTypeOption[]> =>
    api.get<SetTypeOption[]>("/sets/types").then((res) => res.data),

  create: (
    data: FormData | Record<string, unknown>,
    isGenerated?: boolean,
  ): Promise<FlashcardSet> =>
    api
      .post<FlashcardSet>("/my-sets", data, { params: { isGenerated } })
      .then((res) => res.data),

  update: (id: EntityId, data: FormData | Record<string, unknown>) =>
    api.put(`/my-sets/${id}`, data),

  remove: (id: EntityId) => api.delete(`/my-sets/${id}`),

  generate: (formData: FormData): Promise<GenerateSetResponse> =>
    api
      .post<GenerateSetResponse>("my-sets/generate", formData)
      .then((res) => res.data),

  addCategory: (setId: EntityId, categoryId: EntityId) =>
    api.post(`my-sets/${setId}/add-category`, null, {
      params: { categoryId },
    }),

  removeCategory: (setId: EntityId, categoryId: EntityId) =>
    api.post(`my-sets/${setId}/remove-category`, null, {
      params: { categoryId },
    }),

  getProgress: (setId: EntityId): Promise<PracticeProgressResponse> =>
    api
      .get<PracticeProgressResponse>(`/sets/${setId}/get-progress`)
      .then((res) => res.data),

  resetProgress: (setId: EntityId) =>
    api.post(`/sets/${setId}/reset-set-progress`),
};
