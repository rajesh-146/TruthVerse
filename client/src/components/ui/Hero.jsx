import Button from "../common/Button";

function Hero() {
  return (
    <section className="relative overflow-hidden py-24">

      {/* Background Glow */}
      <div className="absolute left-1/2 top-0 h-96 w-96 -translate-x-1/2 rounded-full bg-purple-600/20 blur-3xl"></div>

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center px-6 text-center">

        <div className="mb-6 rounded-full border border-purple-500/40 bg-purple-500/10 px-5 py-2">
          <span className="text-sm font-medium text-purple-300">
            🎉 Multiplayer Party Platform
          </span>
        </div>

        <h1 className="text-5xl font-extrabold leading-tight md:text-7xl">
          Play.
          <br />
          Laugh.
          <br />
          <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">
            Connect.
          </span>
        </h1>

        <p className="mt-8 max-w-2xl text-lg text-slate-400">
          The ultimate multiplayer Truth or Dare platform where friends create unforgettable memories together.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Button text="Play as Guest" />
          <Button text="Create Account" variant="secondary" />
        </div>

      </div>
    </section>
  );
}

export default Hero;