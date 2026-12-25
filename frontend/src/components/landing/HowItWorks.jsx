import { GoalDoodle, ChallengeDoodle, LevelDoodle } from "./Doodles.jsx";

const STEPS = [
  {
    number: "1",
    Doodle: GoalDoodle,
    title: "Write one goal",
    text: "Type what you want to finish. You can edit it or delete it any time, and other students can't see it.",
  },
  {
    number: "2",
    Doodle: ChallengeDoodle,
    title: "Do today's challenge",
    text: "The admin posts a challenge: a question, sometimes with an image or a PDF. Work it out, then mark it done.",
  },
  {
    number: "3",
    Doodle: LevelDoodle,
    title: "Watch your level move",
    text: "Every finished challenge pays XP and coins. Every 100 XP is a new level.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="mx-auto w-full max-w-[1400px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <p className="font-hand text-2xl text-action sm:text-3xl">three steps, that&apos;s all</p>
      <h2 className="mt-1 font-display text-4xl font-black text-ink sm:text-5xl">How it works</h2>

      <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-14">
        {STEPS.map(({ number, Doodle, title, text }) => (
          <div key={number}>
            <div className="flex items-end gap-4">
              <Doodle className="h-24 w-24" />
              <span className="font-hand text-6xl leading-none text-action">{number}</span>
            </div>
            <h3 className="mt-5 font-display text-2xl font-black text-ink">{title}</h3>
            <p className="mt-2 text-ink2">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}