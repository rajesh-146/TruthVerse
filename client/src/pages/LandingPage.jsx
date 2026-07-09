import Navbar from "../components/layout/Navbar";
import Hero from "../components/ui/Hero";
import Stats from "../components/ui/Stats";
import Features from "../components/ui/Features";

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main>
        <Hero />
        <Stats />
        <Features />
      </main>
    </div>
  );
}

export default LandingPage;