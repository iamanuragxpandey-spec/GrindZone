import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import AppHeader from "../../components/layout/AppHeader.jsx";
import GoalsSection from "../../components/goals/GoalsSection.jsx";

// Students use the combined planner page. Admins see every student's goals here.
export default function Goals() {
  const { user } = useAuth();

  if (user.role !== "admin") {
    return <Navigate to="/schedule" replace />;
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <GoalsSection />
      </main>
    </div>
  );
}