import { Link } from "react-router-dom";

export default function AuthLayout({ heading, text, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
      <section className="hidden flex-col justify-center bg-linear-to-br from-brand/25 via-[#0b0f18] to-[#0b0f18] p-16 lg:flex">
        <Link to="/" className="mb-7 text-2xl font-black">
          GRIND<span className="text-neon">ZONE</span>
        </Link>
        <h1 className="mb-3 text-5xl font-black">{heading}</h1>
        <p className="max-w-lg text-lg leading-relaxed text-muted">{text}</p>
      </section>

      <section className="grid place-items-center p-6">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 block text-center text-2xl font-black lg:hidden">
            GRIND<span className="text-neon">ZONE</span>
          </Link>
          {children}
        </div>
      </section>
    </div>
  );
}
