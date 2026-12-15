import type { AxiosRequestConfig } from "axios";
import api from "./client";
import type {
  AuthUser,
  ChangePasswordPayload,
  LoginPayload,
  RegisterPayload,
  VerifyEmailPayload,
} from "../types/models";

export const authApi = {
  checkAuth: (): Promise<AuthUser> =>
    api
      .get<AuthUser>("/auth/me", { skipErrorToast: true })
      .then((res) => res.data),

  login: (data: LoginPayload, returnUrl?: string | null) => {
    const url = returnUrl
      ? `/auth/login?returnUrl=${encodeURIComponent(returnUrl)}`
      : "/auth/login";
    return api.post(url, data);
  },

  register: (data: RegisterPayload) => api.post("/auth/register", data),

  logout: () => api.post("/auth/logout"),

  verifyEmail: (data: VerifyEmailPayload, config?: AxiosRequestConfig) =>
    api.post("/auth/verify-email", data, config),

  changePassword: (data: ChangePasswordPayload) =>
    api.post("/auth/change-password", data),
};
