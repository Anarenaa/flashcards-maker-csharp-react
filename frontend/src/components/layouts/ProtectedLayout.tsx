import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../../providers/authContext";
import Loader from "../ui/Loader";

export default function ProtectedLayout() {
  const { isAuth } = useAuth();
  const location = useLocation();

  if (!isAuth) {
    const returnUrl = `${location.pathname}${location.search}`;
    return (
      <Navigate
        to={`/login?returnUrl=${encodeURIComponent(returnUrl)}`}
        replace
      />
    );
  }

  return (
    <Suspense fallback={<Loader scale={1.2} fullHeight={true} />}>
      <Outlet />
    </Suspense>
  );
}
