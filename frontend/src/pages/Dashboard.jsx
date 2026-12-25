import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AppHeader from "../components/AppHeader.jsx";
import Avatar from "../components/Avatar.jsx";
import { getLevel } from "../utils/level.js";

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
  const isAdmin = user.role === "admin";
  const { level, into, needed } = getLevel(user.xp);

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

  const links = isAdmin
    ? [
        { to: "/admin/challenges", title: "Manage challenges", text: "Create, edit and delete daily challenges." },
        { to: "/goals", title: "Review all goals", text: "See every student's study goals." },
        { to: "/admin/users", title: "Manage users", text: "See all registered accounts." },
        { to: "/profile", title: "Profile", text: "Change your profile picture." },
      ]
    : [
        { to: "/challenges", title: "Daily challenges", text: "Finish challenges to earn XP and coins." },
        { to: "/goals", title: "My study goals", text: "Plan and track what you want to learn." },
        { to: "/profile", title: "Profile", text: "Change your profile picture." },
      ];

  return (
    <div className="min-h-screen">
      <AppHeader>
        <Link
          to="/profile"
          className="flex items-center gap-2 rounded-xl border border-line bg-panel2 px-3 py-1.5 font-bold text-white hover:border-brand"
        >
          <Avatar user={user} size={28} />
          <span className="hidden sm:inline">Profile</span>
        </Link>
        <button
          onClick={handleLogout}
          className="rounded-xl border border-line bg-panel2 px-4 py-2 font-bold text-white hover:border-brand"
        >
          Logout
        </button>
      </AppHeader>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex items-center gap-4">
          <Avatar user={user} size={64} />
          <div>
            <p className="text-xs font-black tracking-[0.15em] text-neon">
              {isAdmin ? "ADMIN COMMAND CENTER" : "STUDENT COMMAND CENTER"}
            </p>
            <h1 className="mt-1 text-3xl font-black sm:text-4xl">Welcome, {user.name}</h1>
          </div>
        </div>

        {!isAdmin && !user.avatar_path && (
          <Link
            to="/profile"
            className="mt-6 block rounded-2xl border border-gold bg-gold/10 px-4 py-3 text-sm font-bold text-gold"
          >
            Your profile picture is missing. Add one on your profile page.
          </Link>
        )}

        {!isAdmin && (
          <section className="mt-6 rounded-3xl border border-line bg-panel p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-muted">Level</p>
                <p className="text-4xl font-black">{level}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted">{user.xp} XP total</p>
                <p className="text-sm font-bold text-gold">{user.coins} coins</p>
              </div>
            </div>
            <div className="mt-4 h-3 overflow-hidden rounded-full bg-panel2">
              <div
                className="h-full rounded-full bg-brand"
                style={{ width: `${(into / needed) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              {needed - into} XP to reach level {level + 1}
            </p>
          </section>
        )}

        <section className="mt-6 grid gap-4 sm:grid-cols-2">
          {links.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-2xl border border-line bg-panel p-5 hover:border-brand"
            >
              <p className="text-lg font-black">{item.title}</p>
              <p className="mt-1 text-sm text-muted">{item.text}</p>
            </Link>
          ))}
        </section>

        <h2 className="mt-10 text-xl font-black">Account details</h2>
        <section className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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