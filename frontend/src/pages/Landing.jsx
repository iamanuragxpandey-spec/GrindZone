import { Link } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const features = [
  { title: "Daily learning plan", text: "Tell us your goal and your time. Get a day-by-day schedule that fits your week." },
  { title: "Focus sessions", text: "Stay on task with a timer, random presence checks and a quick recap quiz." },
  { title: "VS Battles", text: "Challenge other learners in Python, Java, JavaScript and general knowledge." },
  { title: "XP, coins and streaks", text: "Earn rewards, keep your streak and climb the weekly leaderboard." },
];

export default function Landing() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-6">
        <section className="max-w-3xl py-16 sm:py-20">
          <p className="text-xs font-black tracking-[0.15em] text-neon">GAMIFIED LEARNING</p>
          <h1 className="mt-2 text-4xl font-black leading-tight sm:text-6xl">
            Learn. Focus. Level up.
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            GrindZone turns your daily study into a game. Follow a personal plan,
            finish focus sessions, battle other learners and earn XP and coins.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-xl bg-linear-to-br from-brand to-brand2 px-5 py-3 font-black text-white"
            >
              Get started
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-line bg-panel2 px-5 py-3 font-black text-white"
            >
              I have an account
            </Link>
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border border-line bg-panel p-5">
              <h3 className="text-lg font-bold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.text}</p>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
