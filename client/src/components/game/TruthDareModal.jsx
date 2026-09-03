function TruthDareModal({
  currentPlayer,
  onTruth,
  onDare,
}) {
  if (!currentPlayer) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70">

      <div className="w-[450px] rounded-2xl bg-slate-900 p-8 shadow-2xl">

        <h2 className="text-center text-3xl font-bold text-white">
          {currentPlayer.username}'s Turn
        </h2>

        <p className="mt-3 text-center text-slate-400">
          Choose one option
        </p>

        <div className="mt-10 flex gap-4">

          <button
            onClick={onTruth}
            className="flex-1 rounded-xl bg-blue-600 py-4 font-semibold text-white transition hover:bg-blue-700"
          >
            🎯 Truth
          </button>

          <button
            onClick={onDare}
            className="flex-1 rounded-xl bg-red-600 py-4 font-semibold text-white transition hover:bg-red-700"
          >
            🔥 Dare
          </button>

        </div>

      </div>

    </div>
  );
}

export default TruthDareModal;