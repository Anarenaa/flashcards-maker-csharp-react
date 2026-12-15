import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "../../api/queryKeys";
import { useAuth } from "../../providers/authContext";

interface GuestLocationState {
  loggedOut?: boolean;
}

export default function GuestOnlyLayout() {
  const { isAuth } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();
  const locationState = location.state as GuestLocationState | null;
  const isLoggedOut = Boolean(locationState?.loggedOut);

  useEffect(() => {
    if (isLoggedOut && isAuth) {
      queryClient.setQueryData(queryKeys.auth.me, false);
      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });
    }
  }, [isLoggedOut, isAuth, queryClient]);

  if (isAuth && !isLoggedOut) {
    return <Navigate to="/main" replace />;
  }

  return <Outlet />;
}
