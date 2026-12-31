import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

const STUDENT_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/schedule", label: "Plan & goals" },
  { to: "/challenges", label: "Challenges" },
  
  { to: "/profile", label: "Profile" },
];

const ADMIN_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/challenges", label: "Challenges" },
  { to: "/goals", label: "Goals" },
  { to: "/admin/appeals", label: "Appeals" },
  { to: "/profile", label: "Profile" },
];

const linkClass = ({ isActive }) =>
  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold ${
    isActive ? "bg-brand text-white" : "text-muted hover:text-white"
  }`;

// Top bar for logged-in pages. Whatever you put inside goes on the right.
export default function AppHeader({ children }) {
  const { user } = useAuth();
  const links = !user || user.is_banned ? [] : user.role === "admin" ? ADMIN_LINKS : STUDENT_LINKS;

  return (
    <header className="border-b border-line bg-[#0b0f18] px-4 py-3 sm:px-8">
      <div className="flex items-center justify-between gap-3">
        <Link to="/dashboard" className="text-xl font-black sm:text-2xl">
          GRIND<span className="text-neon">ZONE</span>
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">{children}</div>
      </div>
      {links.length > 0 && (
        <nav className="mt-3 flex gap-1 overflow-x-auto md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}