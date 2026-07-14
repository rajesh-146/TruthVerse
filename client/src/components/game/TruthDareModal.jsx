function TruthDareModal({
  currentPlayer,
  onTruth,
  onDare,
}) {
  if (!currentPlayer) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/70">

      <div className="w-112.5 rounded-2xl bg-slate-900 p-8">

        <h2 className="text-center text-3xl font-bold text-white">

          {currentPlayer.username}'s Turn

        </h2>

        <p className="mt-3 text-center text-slate-400">

          Choose one option

        </p>

        <div className="mt-10 flex gap-4">

          <button
            onClick={onTruth}
            className="flex-1 rounded-xl bg-blue-600 py-4 text-white"
          >
            Truth
          </button>

          <button
            onClick={onDare}
            className="flex-1 rounded-xl bg-red-600 py-4 text-white"
          >
            Dare
          </button>

        </div>

      </div>

    </div>
  );
}

export default TruthDareModal;