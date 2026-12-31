import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="text-sm font-black tracking-[0.2em] text-neon">ERROR 404</p>
      <h1 className="mt-3 text-5xl font-black">Page not found</h1>
      <p className="mt-3 max-w-md text-muted">
        This page does not exist or was moved. Let us get you back to the grind.
      </p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="rounded-xl border border-line bg-panel2 px-5 py-3 font-bold text-white hover:border-brand">
          Home
        </Link>
        <Link to="/dashboard" className="rounded-xl bg-brand px-5 py-3 font-black text-white">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}