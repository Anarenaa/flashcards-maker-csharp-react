import api from "./client";

export const authApi = {
  checkAuth: () =>
    api.get("/auth/me", { skipErrorToast: true }).then((res) => res.data),

  login: (data, returnUrl) => {
    const url = returnUrl
      ? `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`
      : "/auth/login";
    return api.post(url, data);
  },

  register: (data) => api.post("/auth/register", data),

  logout: () => api.post("/auth/logout"),

  verifyEmail: (data, config) => api.post("/auth/verify-email", data, config),

  changePassword: (data) => api.post("/auth/change-password", data),
};
