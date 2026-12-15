import api from "./client";

export const supportApi = {
  sendEmail: (data, config) => api.post("/emails/to-support", data, config),
};
