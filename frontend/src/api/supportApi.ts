import type { AxiosRequestConfig } from "axios";
import api from "./client";
import type { SupportEmailPayload } from "../types/models";

export const supportApi = {
  sendEmail: (data: SupportEmailPayload, config?: AxiosRequestConfig) =>
    api.post("/emails/to-support", data, config),
};
