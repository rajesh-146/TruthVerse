import Navbar from "../components/layout/Navbar";
import Hero from "../components/ui/Hero";
import Stats from "../components/ui/Stats";
import Features from "../components/ui/Features";
import HowItWorks from "../components/ui/HowItWorks";
import Footer from "../components/layout/Footer";

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main>
        <Hero />
        <Stats />
        <Features />
        <HowItWorks />
      </main>
      <Footer />
    </div>
  );
}

export default LandingPage;