import api from "./client";

export const flashcardsApi = {
  getBySet: (setId, { page, pageSize }) =>
    api
      .get(`sets/${setId}/flashcards`, {
        params: {
          page,
          pageSize: pageSize === "all" ? 0 : pageSize,
        },
      })
      .then((res) => res.data),

  create: (setId, formData) =>
    api.post(`/sets/${setId}/flashcards`, formData).then((res) => res.data),

  createBatch: (setId, cards) =>
    api.post(`sets/${setId}/flashcards/batch`, cards),

  update: (setId, cardId, formData) =>
    api.put(`/sets/${setId}/flashcards/${cardId}`, formData),

  remove: (setId, cardId) => api.delete(`/sets/${setId}/flashcards/${cardId}`),

  getHint: (setId, term) =>
    api
      .post(`sets/${setId}/flashcards/hint`, null, { params: { term } })
      .then((res) => res.data),

  getContexts: (setId, cardId) =>
    api
      .get(`/sets/${setId}/flashcards/${cardId}/contexts`)
      .then((res) => res.data),

  createContext: (setId, cardId, formData) =>
    api
      .post(`/sets/${setId}/flashcards/${cardId}/contexts`, formData)
      .then((res) => res.data),

  updateContext: (setId, cardId, contextId, formData) =>
    api
      .put(
        `/sets/${setId}/flashcards/${cardId}/contexts/${contextId}`,
        formData,
      )
      .then((res) => res.data),

  deleteContext: (setId, cardId, contextId) =>
    api.delete(`/sets/${setId}/flashcards/${cardId}/contexts/${contextId}`),

  generateContexts: (setId, cardId) =>
    api
      .post(`/sets/${setId}/flashcards/${cardId}/generate-context`)
      .then((res) => res.data),
};
