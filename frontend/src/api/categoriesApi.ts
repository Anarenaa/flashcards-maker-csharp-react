import api from "./client";
import type { Category } from "../types/models";

export const categoriesApi = {
  getAll: (): Promise<Category[]> =>
    api.get<Category[]>("/categories").then((res) => res.data),
};
