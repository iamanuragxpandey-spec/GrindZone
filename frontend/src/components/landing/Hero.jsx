import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { Squiggle, CurvyArrow, NotebookPage } from "./Doodles.jsx";

export default function Hero() {
  const { user } = useAuth();

  return (
    <section className="mx-auto grid w-full max-w-[1400px] items-center gap-10 px-5 pb-16 pt-6 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-12 lg:pb-24 lg:pt-12">
      <div>
        <p className="font-hand text-2xl text-action sm:text-3xl">
          for students who plan a lot and finish a little
        </p>
        <h1 className="mt-3 font-display text-5xl font-black leading-[1.03] text-ink sm:text-6xl xl:text-7xl">
          Set one study goal.{" "}
          <span className="relative inline-block">
            Finish it today.
            <Squiggle className="absolute -bottom-3 left-0 w-full text-action" />
          </span>
        </h1>
        <p className="mt-8 max-w-xl text-lg text-ink2 sm:text-xl">
          GrindZone is a study tracker. You write down what you want to learn, do one small
          challenge a day, and earn XP and coins for showing up. No giant plans, no setup.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link
            to={user ? "/dashboard" : "/register"}
            className="rounded-xl bg-action px-7 py-4 text-lg font-bold text-white hover:bg-[#5a3de0]"
          >
            {user ? "Open my dashboard" : "Create my free account"}
          </Link>
          <a href="#how" className="font-bold text-ink underline decoration-2 underline-offset-4">
            See how a day works
          </a>
        </div>

        <div className="mt-6 flex items-start gap-2 text-ink2">
          <CurvyArrow className="h-14 w-20 shrink-0 -rotate-12 -scale-x-100 text-ink2" />
          <p className="font-hand text-2xl leading-6">
            free, takes a minute.
            <br />
            you&apos;ll need a profile picture.
          </p>
        </div>
      </div>

      <NotebookPage className="mx-auto w-full max-w-xl" />
    </section>
  );
}