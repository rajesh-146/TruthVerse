import Navbar from "../components/layout/Navbar";
import Hero from "../components/ui/Hero";
import Stats from "../components/ui/Stats";

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main>
        <Hero />
        <Stats />
      </main>
    </div>
  );
}

export default LandingPage;