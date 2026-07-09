function Features() {
  const features = [
    {
      icon: "🎲",
      title: "Smart Spin Wheel",
      description:
        "Randomly selects the next player to keep every game exciting.",
    },
    {
      icon: "👥",
      title: "Multiplayer Rooms",
      description:
        "Create private rooms and invite your friends instantly.",
    },
    {
      icon: "💬",
      title: "Custom Questions",
      description:
        "Add your own Truth and Dare questions for unique gameplay.",
    },
    {
      icon: "🏆",
      title: "Achievements",
      description:
        "Earn badges and track your game progress.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="text-center">
        <h2 className="text-4xl font-bold">
          Why Choose{" "}
          <span className="text-purple-500">
            TruthVerse?
          </span>
        </h2>

        <p className="mt-4 text-slate-400">
          Everything you need for an unforgettable party experience.
        </p>
      </div>

      <div className="mt-16 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <div
            key={feature.title}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 transition-all duration-300 hover:-translate-y-3 hover:border-purple-500 hover:shadow-xl hover:shadow-purple-500/10"
          >
            <div className="text-5xl">
              {feature.icon}
            </div>

            <h3 className="mt-6 text-xl font-semibold">
              {feature.title}
            </h3>

            <p className="mt-3 text-slate-400">
              {feature.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Features;