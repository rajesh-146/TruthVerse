function Stats() {
  const stats = [
    {
      number: "500+",
      label: "Truth & Dare Questions",
    },
    {
      number: "Unlimited",
      label: "Game Rooms",
    },
    {
      number: "Real-Time",
      label: "Multiplayer",
    },
    {
      number: "100%",
      label: "Free to Play",
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-6 pb-24">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center transition-all duration-300 hover:-translate-y-3 hover:border-purple-500 hover:shadow-xl hover:shadow-purple-500/10"
          >
            <h2 className="text-3xl font-bold text-purple-500">
              {item.number}
            </h2>

            <p className="mt-2 text-slate-400">
              {item.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Stats;