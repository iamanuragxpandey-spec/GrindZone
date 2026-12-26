import { useState } from "react";

// Put real screenshots in frontend/public/screens/ with these file names.
// A picture that is missing is simply not shown.
const SHOTS = [
  { file: "dashboard.png", caption: "Your dashboard: level, XP and coins" },
  { file: "challenges.png", caption: "Today's challenges" },
  { file: "profile.png", caption: "Your profile" },
];

export default function Screens() {
  const [loaded, setLoaded] = useState({});
  const anyLoaded = Object.values(loaded).some(Boolean);

  return (
    <section className={anyLoaded ? "bg-paper2" : "hidden"}>
      <div className="mx-auto w-full max-w-[1400px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <p className="font-hand text-2xl text-action sm:text-3xl">the real thing</p>
        <h2 className="mt-1 font-display text-4xl font-black text-ink sm:text-5xl">
          This is what it looks like
        </h2>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {SHOTS.map((shot, index) => (
            <figure key={shot.file} className={loaded[shot.file] ? "" : "hidden"}>
              <img
                src={`/screens/${shot.file}`}
                alt={shot.caption}
                onLoad={() => setLoaded((state) => ({ ...state, [shot.file]: true }))}
                onError={() => setLoaded((state) => ({ ...state, [shot.file]: false }))}
                className={`w-full rounded-lg border-2 border-ink ${index % 2 === 0 ? "-rotate-1" : "rotate-1"}`}
              />
              <figcaption className="mt-3 font-hand text-2xl text-ink2">{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}