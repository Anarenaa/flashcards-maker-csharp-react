import api from "./client";
import type { EntityId, UserProfile } from "../types/models";

export const usersApi = {
  getMyProfile: (): Promise<UserProfile> =>
    api.get<UserProfile>("users/me").then((res) => res.data),

  updateMyProfile: (formData: FormData) => api.put("users/me", formData),

  deleteMyAccount: () => api.delete("/users/me"),

  switchMyPublicity: () => api.post("/users/switch-my-publicity"),

  makeMySetsPrivate: () => api.post("/users/make-my-sets-private"),

  getUserProfile: (id: EntityId): Promise<UserProfile> =>
    api.get<UserProfile>(`users/${id}`).then((res) => res.data),
};
