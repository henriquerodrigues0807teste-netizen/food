import { Navigate, useParams } from "react-router-dom";
import { useAuth, UserRole } from "../context/AuthContext";
import { ReactNode } from "react";

interface PrivateRouteProps {
  children: ReactNode;
  role?: UserRole;
}

export function PrivateRoute({ children, role }: PrivateRouteProps) {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();

  if (!user) return <Navigate to={`/${slug}/login`} />;
  if (role && user.tipo !== role) return <Navigate to={`/${slug}`} />;

  return <>{children}</>;
}
