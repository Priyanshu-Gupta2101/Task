import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "./auth-context";

/** Route guard: renders child routes when signed in, otherwise redirects to /login. */
export function RequireAuth() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    const from = location.pathname + location.search;
    return <Navigate to="/login" replace state={{ from }} />;
  }
  return <Outlet />;
}
