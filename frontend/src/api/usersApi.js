import api from "./client";

export const usersApi = {
  getMyProfile: () => api.get("users/me").then((res) => res.data),

  updateMyProfile: (formData) => api.put("users/me", formData),

  deleteMyAccount: () => api.delete("/users/me"),

  switchMyPublicity: () => api.post("/users/switch-my-publicity"),

  makeMySetsPrivate: () => api.post("/users/make-my-sets-private"),

  getUserProfile: (id) => api.get(`users/${id}`).then((res) => res.data),
};
