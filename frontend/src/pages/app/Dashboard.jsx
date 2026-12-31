import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import AppHeader from "../../components/layout/AppHeader.jsx";
import Avatar from "../../components/ui/Avatar.jsx";
import { getChallenges } from "../../api/challenges.js";
import { getGoals } from "../../api/goals.js";
import { getUsers } from "../../api/users.js";
import { getSchedules } from "../../api/schedules.js";
import { getLevel } from "../../utils/level.js";

function greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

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

// Which day of the saved plan is today, and what should the student study?
function todayInPlan(schedule) {
  const plan = schedule?.plan;
  if (!plan?.weeks?.length) return null;

  const start = new Date(schedule.created_at);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dayNumber = Math.round((today - start) / 86400000) + 1;
  const total = plan.duration_days ?? plan.weeks.length * 7;
  const goalName = plan.goal || plan.title;

  if (dayNumber > total) {
    return { finished: true, total, goalName };
  }
  const weekIndex = Math.min(Math.floor((dayNumber - 1) / 7), plan.weeks.length - 1);
  const week = plan.weeks[weekIndex];
  const topic = week.topics[((dayNumber - 1) % 7) % week.topics.length];
  return { finished: false, dayNumber, total, goalName, week, topic };
}

function StatCard({ label, value, tone = "text-white", children }) {
  return (
    <div className="rounded-[22px] border border-line bg-panel p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className={`mt-3 text-4xl font-bold ${tone}`}>{value}</p>
      {children}
    </div>
  );
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const isAdmin = user.role === "admin";
  const { level, into, needed } = getLevel(user.xp);
  const [data, setData] = useState({ challenges: null, goals: [], users: [], schedules: [] });

  useEffect(() => {
    let ignore = false;
    const requests = { challenges: getChallenges(), goals: getGoals() };
    if (isAdmin) requests.users = getUsers();
    else requests.schedules = getSchedules();
    const keys = Object.keys(requests);

    Promise.allSettled(Object.values(requests)).then((results) => {
      if (ignore) return;
      const out = {};
      keys.forEach((key, i) => {
        out[key] = results[i].status === "fulfilled" ? results[i].value : null;
      });
      setData({
        challenges: out.challenges ? out.challenges.challenges : [],
        goals: out.goals ?? [],
        users: out.users ?? [],
        schedules: out.schedules?.schedules ?? [],
      });
    });
    return () => {
      ignore = true;
    };
  }, [isAdmin]);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  const loaded = data.challenges !== null;
  const challenges = data.challenges ?? [];
  const { goals, users } = data;
  const openChallenges = challenges.filter((item) => !item.completed);
  const featured = openChallenges[0];
  const doneChallenges = challenges.length - openChallenges.length;
  const doneGoals = goals.filter((goal) => goal.status === "done").length;
  const completions = challenges.reduce((sum, item) => sum + (item.completions ?? 0), 0);
  const show = (value) => (loaded ? value.toLocaleString() : "-");

  const activeSchedule = data.schedules.find((s) => s.plan?.weeks?.length);
  const today = activeSchedule ? todayInPlan(activeSchedule) : null;

  let featuredBlock;
  if (isAdmin) {
    featuredBlock = {
      eyebrow: "CHALLENGES",
      title: "Post today's challenge",
      text: "Create, edit and delete daily challenges. Students earn XP and coins when they finish them.",
      to: "/admin/challenges",
      button: "Manage challenges",
      focus: false,
    };
  } else if (!loaded) {
    featuredBlock = {
      eyebrow: "LOADING",
      title: "Getting your day ready...",
      text: "",
      to: "/schedule",
      button: "Open my plan",
      focus: false,
    };
  } else if (today && !today.finished) {
    const others = today.week.topics.filter((t) => t !== today.topic);
    featuredBlock = {
      eyebrow: `DAY ${today.dayNumber} / ${today.total} — ${today.goalName.toUpperCase()}`,
      title: today.topic,
      text: `From ${today.week.title}.${others.length ? ` This week also covers: ${others.join(", ")}.` : ""}`,
      to: "/schedule",
      button: "Open my plan",
      focus: true,
    };
  } else if (today?.finished) {
    featuredBlock = {
      eyebrow: `PLAN COMPLETE — ${today.goalName.toUpperCase()}`,
      title: "You finished your roadmap",
      text: "Nice work. Make a new plan to keep the streak going.",
      to: "/schedule",
      button: "Make a new plan",
      focus: false,
    };
  } else {
    featuredBlock = {
      eyebrow: "NO PLAN YET",
      title: "Let the AI build your plan",
      text: "Tell GrindZone what you want to learn and how much time you have. Your daily topic shows up here.",
      to: "/schedule",
      button: "Create my plan",
      focus: false,
    };
  }

  const planLabel = isAdmin
    ? null
    : !loaded
      ? null
      : today && !today.finished
        ? { text: "AI plan active", tone: "text-good" }
        : { text: "No active plan", tone: "text-muted" };

  const sideCards = isAdmin
    ? [
        { label: "USERS", title: `${show(users.length)} accounts`, to: "/admin/users", button: "Manage users", color: "bg-brand" },
        { label: "STUDY GOALS", title: `${show(goals.length)} total`, to: "/goals", button: "Review goals", color: "bg-brand2" },
      ]
    : [
        {
          label: "DAILY CHALLENGE",
          title: !loaded ? "-" : featured ? featured.title : "All caught up",
          meta: featured ? `+${featured.xp_reward} XP · +${featured.coin_reward} coins` : null,
          to: "/challenges",
          button: "Play Challenge",
          color: "bg-brand2",
        },
        {
          label: "STUDY GOALS",
          title: loaded ? `${doneGoals} of ${goals.length} done` : "-",
          meta: null,
          to: "/schedule?tab=goals",
          button: "Open goals",
          color: "bg-brand",
        },
      ];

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
      <AppHeader>
        <Link
          to="/profile"
          aria-label="Open your profile"
          className="flex items-center gap-3 rounded-full border border-line bg-panel py-1 pl-1 pr-4 hover:border-brand"
        >
          <Avatar user={user} size={36} />
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-bold text-white">{user.name}</span>
            <span className="block text-xs text-muted">{isAdmin ? "Admin" : `Level ${level}`}</span>
          </span>
          <span className="text-sm font-bold text-neon sm:hidden">Profile</span>
        </Link>
        <button
          onClick={handleLogout}
          className="rounded-xl border border-line bg-panel2 px-4 py-2 font-bold text-white hover:border-brand"
        >
          Logout
        </button>
      </AppHeader>

      <main className="mx-auto w-full max-w-[1600px] px-5 py-10 sm:px-8 lg:px-12">
        <p className="text-xs font-black tracking-[0.15em] text-neon">
          {isAdmin ? "ADMIN COMMAND CENTER" : "STUDENT COMMAND CENTER"}
        </p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl lg:text-[44px]">
          {greeting()}, {user.name}
        </h1>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {isAdmin ? (
            <>
              <StatCard label="Registered users" value={show(users.length)} />
              <StatCard label="Challenges posted" value={show(challenges.length)} />
              <StatCard label="Study goals" value={show(goals.length)} />
              <StatCard label="Challenges completed" value={show(completions)} tone="text-gold" />
            </>
          ) : (
            <>
              <StatCard label="Level" value={level}>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-panel2">
                  <div className="h-full rounded-full bg-brand" style={{ width: `${(into / needed) * 100}%` }} />
                </div>
                <p className="mt-2 text-xs text-muted">
                  {needed - into} XP to level {level + 1}
                </p>
              </StatCard>
              <StatCard label="Coins" value={(user.coins ?? 0).toLocaleString()} tone="text-gold" />
              <StatCard label="Total XP" value={(user.xp ?? 0).toLocaleString()} />
              <StatCard label="Challenges done" value={show(doneChallenges)} />
            </>
          )}
        </section>

        <div className="mt-12 flex items-center justify-between gap-3">
          <h2 className="text-2xl font-bold sm:text-3xl">Today&apos;s Grind</h2>
          {planLabel && <p className={`text-sm font-bold ${planLabel.tone}`}>{planLabel.text}</p>}
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
          <article className="flex flex-col rounded-[22px] border border-line bg-panel2 p-6 sm:p-9">
            <p className="text-sm font-bold text-neon">{featuredBlock.eyebrow}</p>
            <h3 className="mt-4 text-2xl font-bold sm:text-3xl">{featuredBlock.title}</h3>
            {featuredBlock.text && (
              <p className="mt-3 line-clamp-3 max-w-3xl text-lg text-muted">{featuredBlock.text}</p>
            )}
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              <Link
                to={featuredBlock.to}
                className="inline-block rounded-[14px] bg-brand px-7 py-4 font-bold text-white"
              >
                {featuredBlock.button}
              </Link>
              {featuredBlock.focus && (
                <span className="rounded-[14px] border border-line px-5 py-4 text-sm font-bold text-muted">
                  Start Focus Session: coming next sprint
                </span>
              )}
            </div>
          </article>

          <div className="grid gap-5">
            {sideCards.map((card) => (
              <article key={card.label} className="flex flex-col rounded-[22px] border border-line bg-panel p-6">
                <p className="text-xs font-bold uppercase tracking-wide text-muted">{card.label}</p>
                <p className="mt-3 text-2xl font-bold sm:text-3xl">{card.title}</p>
                {card.meta && <p className="mt-2 text-sm font-bold text-gold">{card.meta}</p>}
                <Link
                  to={card.to}
                  className={`mt-6 block rounded-[14px] px-5 py-3.5 text-center font-bold text-white ${card.color}`}
                >
                  {card.button}
                </Link>
              </article>
            ))}
          </div>
        </div>

        <h2 className="mt-14 text-xl font-bold">Account details</h2>
        <section className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {details.map((d) => (
            <div key={d.label} className="rounded-[22px] border border-line bg-panel p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">{d.label}</p>
              <p className="mt-2 break-words text-xl font-bold">{d.value}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}