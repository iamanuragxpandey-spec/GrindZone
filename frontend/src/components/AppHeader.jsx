import { Link } from "react-router-dom";

// Top bar for logged-in pages. Whatever you put inside goes on the right.
export default function AppHeader({ children }) {
  return (
    <header className="flex items-center justify-between gap-3 border-b border-line bg-[#0b0f18] px-4 py-4 sm:px-8">
      <Link to="/dashboard" className="text-xl font-black sm:text-2xl">
        GRIND<span className="text-neon">ZONE</span>
      </Link>
      <div className="flex items-center gap-2 sm:gap-3">{children}</div>
    </header>
  );
}