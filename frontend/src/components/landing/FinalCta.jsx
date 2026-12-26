import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

export default function FinalCta() {
  const { user } = useAuth();

  return (
    <section className="bg-band text-bandtext">
      <div className="mx-auto flex w-full max-w-[1400px] flex-col items-start gap-8 px-5 py-16 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-20">
        <div>
          <p className="font-hand text-2xl text-[#ffd166] sm:text-3xl">still here? good.</p>
          <h2 className="mt-1 font-display text-4xl font-black sm:text-5xl">
            Start with one goal today.
          </h2>
        </div>
        <Link
          to={user ? "/dashboard" : "/register"}
          className="rounded-xl bg-action px-8 py-4 text-lg font-bold text-white hover:bg-[#7c5cff]"
        >
          {user ? "Open my dashboard" : "Create my free account"}
        </Link>
      </div>
    </section>
  );
}