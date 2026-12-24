import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Avatar from "./Avatar.jsx";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-[#0b0f18] px-3 py-3 sm:px-8 sm:py-4">
      <Link to="/" className="text-lg font-black sm:text-2xl">
        GRIND<span className="text-neon">ZONE</span>
      </Link>
      <nav className="flex items-center gap-2.5 text-sm font-bold text-muted sm:gap-6 sm:text-base">
        <Link to="/terms" className="hover:text-white">Terms</Link>
        {user && <Link to="/profile" aria-label="Your profile"><Avatar user={user} size={32} /></Link>}
        {user ? (
          <Link
            to="/dashboard"
            className="rounded-lg bg-linear-to-br from-brand to-brand2 px-3 py-1.5 text-white sm:rounded-xl sm:px-4 sm:py-2"
          >
            Dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="hover:text-white">Login</Link>
            <Link
              to="/register"
              className="rounded-lg bg-linear-to-br from-brand to-brand2 px-3 py-1.5 text-white sm:rounded-xl sm:px-4 sm:py-2"
            >
              Sign up
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
