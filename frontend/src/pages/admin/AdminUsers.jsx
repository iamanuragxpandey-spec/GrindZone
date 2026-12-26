import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUsers } from "../../api/users.js";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    getUsers()
      .then((data) => {
        if (!ignore) setUsers(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-line bg-[#0b0f18] px-4 py-4 sm:px-8">
        <Link to="/dashboard" className="text-xl font-black sm:text-2xl">
          GRIND<span className="text-neon">ZONE</span>
        </Link>
        <Link to="/dashboard" className="font-bold text-muted hover:text-white">
          Back to dashboard
        </Link>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <p className="text-xs font-black tracking-[0.15em] text-neon">ADMIN ONLY</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">All users</h1>
        <p className="mt-1 text-muted">{users.length} registered accounts</p>

        {error && (
          <p className="mt-6 rounded-xl border border-danger bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
        )}
        {loading && <p className="mt-6 text-muted">Loading users...</p>}

        {!loading && !error && (
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-panel">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Goals</th>
                  <th className="px-4 py-3">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 text-muted">#{u.id}</td>
                    <td className="px-4 py-3 font-bold">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`font-bold capitalize ${u.role === "admin" ? "text-gold" : "text-neon"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">{u.goal_count}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(u.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}