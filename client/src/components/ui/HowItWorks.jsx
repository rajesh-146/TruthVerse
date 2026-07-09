function HowItWorks() {
  const steps = [
    {
      number: "01",
      title: "Create a Room",
      description:
        "Create your own private game room in just one click.",
    },
    {
      number: "02",
      title: "Invite Friends",
      description:
        "Share the room code and let your friends join instantly.",
    },
    {
      number: "03",
      title: "Spin & Play",
      description:
        "Start the game and let TruthVerse choose the next player.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">

      <div className="text-center">
        <h2 className="text-4xl font-bold">
          How It{" "}
          <span className="text-purple-500">
            Works
          </span>
        </h2>

        <p className="mt-4 text-slate-400">
          Start playing with your friends in three easy steps.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-3">

        {steps.map((step) => (
          <div
            key={step.number}
            className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center"
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-600 text-2xl font-bold">
              {step.number}
            </div>

            <h3 className="mt-6 text-2xl font-semibold">
              {step.title}
            </h3>

            <p className="mt-4 text-slate-400">
              {step.description}
            </p>
          </div>
        ))}

      </div>
    </section>
  );
}

export default HowItWorks;