import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-5 text-sm text-muted sm:px-8">
      <span>&copy; 2026 GrindZone. Learn. Focus. Level up.</span>
      <Link to="/terms" className="hover:text-white">Terms and Conditions</Link>
    </footer>
  );
}
