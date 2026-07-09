import Button from "../common/Button";

function Hero() {
  return (
    <section className="flex flex-col items-center justify-center text-center px-6 py-24">

      {/* Badge */}
      <div className="mb-6 rounded-full border border-purple-500/40 bg-purple-500/10 px-4 py-2">
        <span className="text-sm font-medium text-purple-300">
          🎉 Multiplayer Party Platform
        </span>
      </div>

      {/* Heading */}
      <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
        Play.
        <br />
        Laugh.
        <br />
        <span className="text-purple-500">
          Connect.
        </span>
      </h1>

      {/* Description */}
      <p className="mt-8 max-w-2xl text-lg text-slate-400">
        The ultimate multiplayer Truth or Dare platform where
        friends create unforgettable memories together.
      </p>

      {/* CTA Buttons */}
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Button text="Play as Guest" />
        <Button text="Create Account" variant="secondary" />
      </div>

    </section>
  );
}

export default Hero;