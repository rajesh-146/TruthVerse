import Navbar from "../components/layout/Navbar";
import Button from "../components/common/Button";

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <Navbar />

      <main className="flex flex-col items-center justify-center text-center mt-24 px-6">
        <h1 className="text-6xl font-extrabold leading-tight">
          Play.
          <br />
          Laugh.
          <br />
          Connect.
        </h1>

        <p className="mt-6 text-xl text-slate-400 max-w-xl">
          The Ultimate Multiplayer Party Gaming Platform.
        </p>

        <div className="flex gap-4 mt-10">
          <Button text="Play as Guest" />
          <Button text="Create Account" variant="secondary" />
        </div>
      </main>
    </div>
  );
}

export default LandingPage;