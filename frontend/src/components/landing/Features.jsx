const WORKING = [
  {
    title: "Study goals",
    text: "Create, edit and delete your own goals. Only you and the admin can see them.",
  },
  {
    title: "Daily challenges",
    text: "Posted by the admin, with an optional image or PDF attached.",
  },
  {
    title: "XP, coins and levels",
    text: "Every finished challenge pays out. 100 XP is one level.",
  },
  {
    title: "Your profile picture",
    text: "Every student has one. Change it any time from your profile.",
  },
  {
    title: "Admin tools",
    text: "Admins manage challenges and can see every registered account.",
  },
];

const COMING = [
  "Focus sessions with a timer",
  "A schedule builder that uses AI",
  "One-on-one quiz battles",
  "A leaderboard and a coin shop",
];

export default function Features() {
  return (
    <section className="mx-auto grid w-full max-w-[1400px] gap-14 px-5 py-16 sm:px-8 lg:grid-cols-5 lg:gap-20 lg:px-12 lg:py-24">
      <div className="lg:col-span-3">
        <p className="font-hand text-2xl text-action sm:text-3xl">no filler, just what&apos;s built</p>
        <h2 className="mt-1 font-display text-4xl font-black text-ink sm:text-5xl">
          What works right now
        </h2>
        <ul className="mt-8 divide-y divide-paperline border-y border-paperline">
          {WORKING.map((item) => (
            <li key={item.title} className="py-5 sm:flex sm:gap-8">
              <p className="font-display text-xl font-black text-ink sm:w-56 sm:shrink-0">{item.title}</p>
              <p className="mt-1 text-ink2 sm:mt-0">{item.text}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className="lg:col-span-2">
        <p className="font-hand text-2xl text-ink2 sm:text-3xl">not built yet</p>
        <h2 className="mt-1 font-display text-3xl font-black text-ink sm:text-4xl">Coming next</h2>
        <ul className="mt-6 space-y-3 font-hand text-2xl text-ink">
          {COMING.map((item) => (
            <li key={item} className="flex gap-3">
              <span className="text-action">&rarr;</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}