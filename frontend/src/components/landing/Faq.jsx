const QUESTIONS = [
  {
    q: "Does it cost anything?",
    a: "No. GrindZone is a college project and there is nothing to pay for.",
  },
  {
    q: "Who can see my goals?",
    a: "You can. The admin can read them too, to review goals. Other students can't.",
  },
  {
    q: "Why do I need a profile picture?",
    a: "Students add one when they sign up so every account has a face. You can swap it any time from your profile.",
  },
  {
    q: "Can I use it on my phone?",
    a: "The website works in a phone browser. An Android app is planned.",
  },
];

export default function Faq() {
  return (
    <section id="faq" className="mx-auto w-full max-w-[1400px] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <p className="font-hand text-2xl text-action sm:text-3xl">quick answers</p>
      <h2 className="mt-1 font-display text-4xl font-black text-ink sm:text-5xl">Questions</h2>
      <dl className="mt-10 grid gap-x-16 gap-y-10 md:grid-cols-2">
        {QUESTIONS.map((item) => (
          <div key={item.q}>
            <dt className="font-display text-xl font-black text-ink">{item.q}</dt>
            <dd className="mt-2 text-ink2">{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}