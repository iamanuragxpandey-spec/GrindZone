import { Link } from "react-router-dom";

export default function LandingFooter() {
  return (
    <footer className="bg-band text-bandtext">
      <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-4 border-t border-ink2 px-5 py-6 text-sm sm:px-8 lg:px-12">
        <p className="text-[#c9c2b0]">GrindZone. A college project, built one sprint at a time.</p>
        <nav className="flex gap-6 font-semibold">
          <Link to="/terms" className="hover:underline">Terms</Link>
          <Link to="/login" className="hover:underline">Log in</Link>
          <Link to="/register" className="hover:underline">Sign up</Link>
        </nav>
      </div>
    </footer>
  );
}