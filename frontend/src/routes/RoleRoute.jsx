import Forbidden from "../pages/app/Forbidden.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function RoleRoute({ roles, children }) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Forbidden />;
  }

  return children;
}