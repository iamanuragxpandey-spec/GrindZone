import { Routes, Route } from "react-router-dom";
import ScrollToTop from "./components/layout/ScrollToTop.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import Landing from "./pages/public/Landing.jsx";
import Login from "./pages/public/Login.jsx";
import Register from "./pages/public/Register.jsx";
import Terms from "./pages/public/Terms.jsx";
import Dashboard from "./pages/app/Dashboard.jsx";
import Goals from "./pages/app/Goals.jsx";
import AdminUsers from "./pages/admin/AdminUsers.jsx";
import Profile from "./pages/app/Profile.jsx";
import Challenges from "./pages/app/Challenges.jsx";
import AdminChallenges from "./pages/admin/AdminChallenges.jsx";
import AdminAppeals from "./pages/admin/AdminAppeals.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";
import NotFound from "./pages/public/NotFound.jsx";
import Banned from "./pages/app/Banned.jsx";
import Schedule from "./pages/app/Schedule.jsx";

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/banned" element={<Banned />} />
      <Route path="/schedule" element={<ProtectedRoute><RoleRoute roles={["student"]}><Schedule /></RoleRoute></ProtectedRoute>} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      <Route path="/goals" element={<ProtectedRoute><Goals /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/challenges" element={<ProtectedRoute><RoleRoute roles={["student"]}><Challenges /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/appeals" element={<ProtectedRoute><RoleRoute roles={["admin"]}><AdminAppeals /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/challenges" element={<ProtectedRoute><RoleRoute roles={["admin"]}><AdminChallenges /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute><RoleRoute roles={["admin"]}><AdminUsers /></RoleRoute></ProtectedRoute>} />
      </Routes>
    </>
  );
}
