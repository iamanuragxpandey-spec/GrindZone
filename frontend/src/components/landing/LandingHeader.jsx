import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

export default function LandingHeader() {
  const { user } = useAuth();

  return (
    <header className="mx-auto flex w-full max-w-[1400px] items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
      <Link to="/" className="font-display text-2xl font-black text-ink">
        GrindZone
      </Link>
      <nav className="flex items-center gap-4 text-sm font-semibold text-ink2 sm:gap-7 sm:text-base">
        <a href="#how" className="hidden hover:text-ink sm:inline">How it works</a>
        <a href="#faq" className="hidden hover:text-ink sm:inline">Questions</a>
        <ThemeToggle />
        {user ? (
          <Link to="/dashboard" className="rounded-lg bg-action px-4 py-2 font-bold text-white hover:bg-[#5a3de0]">
            Open dashboard
          </Link>
        ) : (
          <>
            <Link to="/login" className="hover:text-ink">Log in</Link>
            <Link to="/register" className="rounded-lg bg-action px-4 py-2 font-bold text-white hover:bg-[#5a3de0]">
              Create account
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}