import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const role = user.role.charAt(0).toUpperCase() + user.role.slice(1);

  const details = [
    { label: "Name", value: user.name },
    { label: "Email", value: user.email },
    { label: "Role", value: role },
    { label: "User ID", value: "#" + user.id },
    { label: "Account created (date)", value: formatDate(user.created_at) },
    { label: "Account created (time)", value: formatTime(user.created_at) },
  ];

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-line bg-[#0b0f18] px-4 py-4 sm:px-8">
        <span className="text-xl font-black sm:text-2xl">
          GRIND<span className="text-neon">ZONE</span>
        </span>
        <button
          onClick={handleLogout}
          className="rounded-xl border border-line bg-panel2 px-4 py-2 font-bold text-white hover:border-brand"
        >
          Logout
        </button>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <p className="text-xs font-black tracking-[0.15em] text-neon">{user.role === "admin" ? "ADMIN COMMAND CENTER" : "STUDENT COMMAND CENTER"}</p>
        <h1 className="mt-1 text-3xl font-black sm:text-4xl">Welcome, {user.name}</h1>
        <p className="mt-2 text-muted">Here are your account details.</p>

        <Link
          to="/goals"
          className="mt-5 inline-block rounded-xl bg-linear-to-br from-brand to-brand2 px-5 py-3 font-black text-white"
        >
          {user.role === "admin" ? "Review all goals" : "My study goals"}
        </Link>

        {user.role === "admin" && (
          <Link
            to="/admin/users"
            className="ml-3 mt-5 inline-block rounded-xl border border-line bg-panel2 px-5 py-3 font-black text-white hover:border-brand"
          >
            Manage users
          </Link>
        )}

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {details.map((d) => (
            <div key={d.label} className="rounded-2xl border border-line bg-panel p-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-muted">{d.label}</p>
              <p className="mt-2 break-words text-xl font-black">{d.value}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}
