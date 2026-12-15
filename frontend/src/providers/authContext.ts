import { createContext, useContext } from "react";
import type { UserProfile } from "../types/models";

export interface AuthContextValue {
  isAuth: boolean;
  user: UserProfile | null;
}

export const AuthContext = createContext<AuthContextValue>({
  isAuth: false,
  user: null,
});

export function useAuth(): AuthContextValue {
  return useContext(AuthContext);
}
