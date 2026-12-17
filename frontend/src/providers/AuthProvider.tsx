import { useEffect, useMemo, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import { usersApi } from "../api/usersApi";
import { queryKeys } from "../api/queryKeys";
import { useAppStore } from "../stores/useAppStore";
import Loader from "../components/ui/Loader";
import { AuthContext } from "./authContext";

interface AuthProviderProps {
  children: ReactNode;
}

export default function AuthProvider({ children }: AuthProviderProps) {
  const { data: authData, isLoading: isAuthLoading } = useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authApi.checkAuth();
      } catch {
        return false;
      }
    },
    staleTime: Infinity,
    retry: false,
  });

  const isAuth = Boolean(authData);

  const { data: user = null, isLoading: isUserLoading } = useQuery({
    queryKey: queryKeys.users.me,
    queryFn: usersApi.getMyProfile,
    staleTime: Infinity,
    enabled: isAuth,
  });

  const isPending = isAuthLoading || (isAuth && isUserLoading);
  const userKey = user?.id != null ? String(user.id) : (user?.email ?? null);

  useEffect(() => {
    if (!isPending) {
      useAppStore.getState().syncUser(isAuth ? userKey : null);
    }
  }, [isAuth, isPending, userKey]);

  const value = useMemo(() => ({ isAuth, user }), [isAuth, user]);

  if (isPending) {
    return (
      <Loader
        loadingText="Завантаження додатка..."
        scale={1.2}
        fullHeight={true}
      />
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
