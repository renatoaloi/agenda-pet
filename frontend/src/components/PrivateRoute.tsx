import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/AuthContext";

export function PrivateRoute() {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return <div className="grid min-h-screen place-items-center bg-paper text-ink">Carregando...</div>;
  }
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
}
