import Navbar from "../../components/layout/Navbar.jsx";
import Footer from "../../components/layout/Footer.jsx";

const sections = [
  { title: "1. Accepting these terms", text: "By creating a GrindZone account you agree to these terms. If you do not agree, please do not register." },
  { title: "2. Your account", text: "You must give your real name and a valid email address. Keep your password private. You are responsible for everything that happens under your account." },
  { title: "3. Fair play", text: "GrindZone rewards honest learning. Do not use bots, scripts or tricks to earn XP or coins, and do not cheat, attack or harass other players." },
  { title: "4. XP, coins and items", text: "XP, coins, badges and other items are virtual. They have no cash value and cannot be sold or transferred. Reward amounts may change to keep the game fair." },
  { title: "5. Your data", text: "We store your name, your email, a hashed version of your password and your learning activity. We never store your password in plain text and we do not sell your data." },
  { title: "6. Changes and removal", text: "We may update these terms, or remove accounts that break them." },
  { title: "7. Contact", text: "Questions about these terms can be sent to the GrindZone project team." },
];

export default function Terms() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-6 py-12">
        <p className="text-xs font-black tracking-[0.15em] text-neon">LEGAL</p>
        <h1 className="mt-1 text-4xl font-black">Terms and Conditions</h1>
        <p className="mt-2 text-sm text-muted">
          Last updated: December 2026. GrindZone is a college project, so these terms are a sample and not legal advice.
        </p>

        {sections.map((s) => (
          <section key={s.title} className="mt-8">
            <h2 className="text-lg font-bold">{s.title}</h2>
            <p className="mt-2 leading-relaxed text-slate-300">{s.text}</p>
          </section>
        ))}
      </main>
      <Footer />
    </>
  );
}
