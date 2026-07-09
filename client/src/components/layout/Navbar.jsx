import Button from "../common/Button";

function Navbar() {
  return (
    <nav className="flex items-center justify-between px-8 py-5">
      {/* Logo */}
      <div>
        <h1 className="text-3xl font-bold text-purple-500">
          🎲 TruthVerse
        </h1>
      </div>

      {/* Navigation Buttons */}
      <div className="flex gap-4">
        <Button text="Login" variant="secondary" />
        <Button text="Register" />
      </div>
    </nav>
  );
}

export default Navbar;