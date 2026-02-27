import { Navigate } from "react-router-dom";
import { useRole } from "@/hooks/useRole";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: "admin" | "customer";
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, role, loading } = useRole();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-primary text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) return <Navigate to="/" replace />;

  if (requiredRole === "admin" && role !== "admin") {
    return <Navigate to="/home" replace />;
  }

  if (requiredRole === "customer" && role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
