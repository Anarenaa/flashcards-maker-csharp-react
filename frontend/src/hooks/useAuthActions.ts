import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { authApi } from "../api/authApi";
import { queryKeys } from "../api/queryKeys";
import { useAppStore } from "../stores/useAppStore";

export function useAuthActions() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const completeAuth = useCallback(
    (returnUrl = ""): void => {
      queryClient.setQueryData(queryKeys.auth.me, true);
      queryClient.invalidateQueries({ queryKey: queryKeys.users.me });
      const target = returnUrl.startsWith("/") ? returnUrl : "/main";
      navigate(target, { replace: true });
    },
    [navigate, queryClient],
  );

  const endSession = useCallback(async (): Promise<void> => {
    useAppStore.getState().setTheOnlyUserMode(false);
    await queryClient.cancelQueries();
    navigate("/", { replace: true, state: { loggedOut: true } });
  }, [navigate, queryClient]);

  const logout = useCallback(async (): Promise<void> => {
    await authApi.logout();
    await endSession();
  }, [endSession]);

  return { completeAuth, endSession, logout };
}
