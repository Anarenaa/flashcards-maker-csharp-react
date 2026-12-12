import { createContext, useContext } from "react";

export const AuthContext = createContext({
  isAuth: false,
  user: null,
});

export function useAuth() {
  return useContext(AuthContext);
}
