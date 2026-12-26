import LandingHeader from "../../components/landing/LandingHeader.jsx";
import Hero from "../../components/landing/Hero.jsx";
import HowItWorks from "../../components/landing/HowItWorks.jsx";
import ADay from "../../components/landing/ADay.jsx";
import Features from "../../components/landing/Features.jsx";
import Screens from "../../components/landing/Screens.jsx";
import Faq from "../../components/landing/Faq.jsx";
import FinalCta from "../../components/landing/FinalCta.jsx";
import LandingFooter from "../../components/landing/LandingFooter.jsx";

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper font-body text-ink">
      <LandingHeader />
      <main>
        <Hero />
        <HowItWorks />
        <ADay />
        <Features />
        <Screens />
        <Faq />
        <FinalCta />
      </main>
      <LandingFooter />
    </div>
  );
}