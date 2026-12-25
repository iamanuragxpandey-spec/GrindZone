const MOMENTS = [
  {
    time: "4:30 pm",
    title: "Add one goal",
    text: "\"Finish DBMS chapter 3 notes.\" It takes ten seconds.",
  },
  {
    time: "7:00 pm",
    title: "Open today's challenge",
    text: "A math quiz worth +10 XP and +5 coins.",
  },
  {
    time: "7:20 pm",
    title: "Mark it done",
    text: "The coins land and your level bar moves.",
  },
  {
    time: "9:00 pm",
    title: "Close the tab",
    text: "That's the whole thing. Same again tomorrow.",
  },
];

export default function ADay() {
  return (
    <section className="bg-paper2">
      <div className="mx-auto grid w-full max-w-[1400px] gap-12 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12 lg:py-24">
        <div>
          <p className="font-hand text-2xl text-action sm:text-3xl">a normal tuesday</p>
          <h2 className="mt-1 font-display text-4xl font-black text-ink sm:text-5xl">
            Ten minutes, not a whole system.
          </h2>
          <p className="mt-6 max-w-lg text-lg text-ink2">
            You don&apos;t plan the whole semester here. Add today&apos;s goal, do the challenge,
            come back tomorrow. The XP adds up on its own.
          </p>
        </div>

        <ol className="relative ml-2 border-l-2 border-ink pl-8">
          {MOMENTS.map((moment) => (
            <li key={moment.time} className="relative pb-10 last:pb-0">
              <span className="absolute -left-[41px] top-1.5 h-4 w-4 rounded-full border-2 border-ink bg-[#ffd166]" />
              <p className="font-hand text-2xl text-action">{moment.time}</p>
              <p className="font-display text-xl font-black text-ink">{moment.title}</p>
              <p className="mt-1 text-ink2">{moment.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}