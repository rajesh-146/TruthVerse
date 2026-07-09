import Button from "../common/Button";

function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

        <h1 className="cursor-pointer text-3xl font-bold text-purple-500">
          🎲 TruthVerse
        </h1>

        <div className="hidden gap-4 md:flex">
          <Button text="Login" variant="secondary" />
          <Button text="Register" />
        </div>

      </div>
    </nav>
  );
}

export default Navbar;