import api from "./client";

export const setsApi = {
  getList: (endpoint, params, signal) =>
    api.get(endpoint, { signal, params }).then((res) => res.data),

  getDetails: (endpoint, setId) =>
    api.get(`${endpoint}/${setId}`).then((res) => res.data),

  getTypes: () => api.get("/sets/types").then((res) => res.data),

  create: (formData, isGenerated) =>
    api
      .post("/my-sets", formData, { params: { isGenerated } })
      .then((res) => res.data),

  update: (id, formData) => api.put(`/my-sets/${id}`, formData),

  remove: (id) => api.delete(`/my-sets/${id}`),

  generate: (formData) =>
    api.post("my-sets/generate", formData).then((res) => res.data),

  addCategory: (setId, categoryId) =>
    api.post(`my-sets/${setId}/add-category`, null, {
      params: { categoryId },
    }),

  removeCategory: (setId, categoryId) =>
    api.post(`my-sets/${setId}/remove-category`, null, {
      params: { categoryId },
    }),

  getProgress: (setId) =>
    api.get(`/sets/${setId}/get-progress`).then((res) => res.data),

  resetProgress: (setId) => api.post(`/sets/${setId}/reset-set-progress`),
};
