import Button from "../components/common/Button";

function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center gap-6">
      <h1 className="text-6xl font-bold text-purple-500">
        TruthVerse 🚀
      </h1>

      <p className="text-slate-300 text-xl">
        Play. Laugh. Connect.
      </p>

      <div className="flex gap-4">
        <Button text="Play as Guest" />

        <Button
          text="Create Account"
          variant="secondary"
        />
      </div>
    </div>
  );
}

export default LandingPage;