import { Link } from "react-router-dom";

export default function Forbidden() {
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="text-xs font-black tracking-[0.15em] text-danger">403</p>
        <h1 className="mt-1 text-4xl font-black">Access denied</h1>
        <p className="mt-2 text-muted">You do not have permission to open this page.</p>
        <Link
          to="/dashboard"
          className="mt-6 inline-block rounded-xl bg-linear-to-br from-brand to-brand2 px-5 py-3 font-black text-white"
        >
          Back to dashboard
        </Link>
      </div>
    </div>
  );
}