import { useCallback, useContext, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import socket from "../socket/socket";
import AuthContext from "../context/AuthContextValue";
import { getGameHistory } from "../services/gameSessionService";

const sameUser = (player, user) => player?.userId?.toString() === user?.id?.toString();

function Room() {
  const { roomCode } = useParams();
  const { user } = useContext(AuthContext);
  const [players, setPlayers] = useState([]);
  const [started, setStarted] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [round, setRound] = useState(1);
  const [phase, setPhase] = useState("waiting");
  const [choice, setChoice] = useState(null);
  const [question, setQuestion] = useState("");
  const [playerQuestions, setPlayerQuestions] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [hostId, setHostId] = useState("");
  const [history, setHistory] = useState([]);
  const [historyPlayers, setHistoryPlayers] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyPages, setHistoryPages] = useState(1);
  const [historyPlayer, setHistoryPlayer] = useState("all");
  const [historyRound, setHistoryRound] = useState("all");
  const [historyType, setHistoryType] = useState("all");
  const [historyMode, setHistoryMode] = useState("all");

  const loadHistory = useCallback(async (requestedPage = historyPage) => {
      setHistoryLoading(true);
      try {
        const data = await getGameHistory(roomCode, {
          page: requestedPage,
          limit: 10,
          ...(historyPlayer !== "all" ? { playerId: historyPlayer } : {}),
          ...(historyRound !== "all" ? { round: historyRound } : {}),
          ...(historyType !== "all" ? { type: historyType } : {}),
          ...(historyMode !== "all" ? { mode: historyMode } : {}),
        });
        setHistory(data.history || []);
        setHistoryTotal(data.totalTurns || 0);
        setHistoryPlayers(data.players || []);
        setHistoryPages(data.pagination?.totalPages || 1);
        setHistoryError("");
      } catch (requestError) {
        setHistoryError(requestError.response?.data?.message || "Failed to load game history");
      } finally {
        setHistoryLoading(false);
      }
  }, [historyMode, historyPage, historyPlayer, historyRound, historyType, roomCode]);

  useEffect(() => {
    if (!user) return undefined;

    const join = () => socket.emit("joinRoom", { roomCode });
    const updateTurn = (data) => {
      setStarted(true); setCurrentPlayer(data.currentPlayer); setRound(data.round);
      setPlayers(data.players || []); setChoice(null); setQuestion(""); setDone(false); setPhase("spinning");
      window.setTimeout(() => setPhase((currentPhase) => currentPhase === "spinning" ? "choosing" : currentPhase), 1800);
    };
    const handlers = {
      connect: join,
      roomPlayers: setPlayers,
      roomJoined: (data) => { setPlayers(data.players); setError(""); loadHistory(1); },
      gameStarted: (data) => { setStarted(true); setGameOver(false); setHostId(data.hostId?.toString() || ""); },
      hostChanged: (data) => {setHostId(data.hostId?.toString() || "");},
      gameEnded: (data) => { setGameOver(true); setStarted(true); setPlayers(data.players || []); setRound(data.round || 1); loadHistory(1); },
      wheelSpin: updateTurn,
      questionMode: (data) => { setChoice(data.type); setCurrentPlayer(data.player); setRound(data.round); setPhase("mode"); },
      playerQuestionsUpdated: (data) => { setPlayerQuestions(data.questions || []); setCurrentPlayer(data.player); setPhase("playerQuestions"); },
      questionReceived: (data) => { setChoice(data.type); setQuestion(data.question); setCurrentPlayer(data.player); setRound(data.round); setPhase("question"); },
      turnCompleted: (data) => { setPlayers(data.players || []); setHistoryPage(1); loadHistory(1); },
      socketError: (data) => { setError(data.message); setDone(false); },
    };
    Object.entries(handlers).forEach(([event, handler]) => socket.on(event, handler));
    loadHistory();
    if (socket.connected) join();
    return () => Object.entries(handlers).forEach(([event, handler]) => socket.off(event, handler));
  }, [loadHistory, roomCode, user]);

  const isCurrent = sameUser(currentPlayer, user);
  const isHost = hostId && user?.id?.toString() === hostId;
  const scoreboard = [...(historyPlayers.length ? historyPlayers : players)].sort((a, b) => (b.score || 0) - (a.score || 0));
  const leaderScore = scoreboard[0]?.score || 0;
  const leaderCount = scoreboard.filter((player) => (player.score || 0) === leaderScore).length;
  const updateFilter = (setter) => (event) => { setter(event.target.value); setHistoryPage(1); };
  const emitChoice = (type) => socket.emit(type === "truth" ? "chooseTruth" : "chooseDare", { roomCode });
  const chooseMode = (mode) => socket.emit("questionModeSelected", { roomCode, mode });
  const submitQuestion = (event) => {
    event.preventDefault();
    if (!draft.trim()) return;
    socket.emit("submitPlayerQuestion", { roomCode, question: draft });
    setDraft("");
  };
  const complete = () => { if (!done) { setDone(true); socket.emit("completeTurn", { roomCode }); } };

  return <main className="min-h-screen bg-slate-950 px-4 py-8 text-white sm:px-8">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div><p className="text-sm uppercase tracking-[0.3em] text-purple-400">TruthVerse room</p><h1 className="mt-2 text-4xl font-bold">{roomCode}</h1></div>
        <button className="rounded-lg bg-purple-600 px-4 py-2 font-semibold hover:bg-purple-500" onClick={() => navigator.clipboard.writeText(roomCode)}>Copy code</button>
      </header>
      {error && <p className="mt-5 rounded-lg border border-red-800 bg-red-950/40 p-3 text-red-300">{error}</p>}
      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_280px]">
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex justify-between text-sm text-slate-400"><span>{started ? `Round ${round}` : "Lobby"}</span><span>{started ? phase : "Waiting for players"}</span></div>
          {!started && <button className="mt-12 w-full rounded-xl bg-purple-600 py-4 font-bold hover:bg-purple-500" onClick={() => socket.emit("startGame", { roomCode })}>Start game</button>}
          {started && !gameOver && <>
            <div className={`mx-auto mt-8 flex aspect-square max-w-65 items-center justify-center rounded-full border-8 border-purple-500 bg-slate-950 text-center shadow-[0_0_50px_rgba(168,85,247,0.25)] ${phase === "spinning" ? "animate-[spin_1.8s_ease-in-out]" : ""}`}>
              <div><p className="text-4xl">{phase === "spinning" ? "🎡" : "🎯"}</p><p className="mt-3 text-xl font-bold">{phase === "spinning" ? "Spinning..." : currentPlayer?.username}</p></div>
            </div>
            {phase !== "spinning" && <p className="mt-6 text-center text-slate-300">{isCurrent ? "Your turn" : `${currentPlayer?.username} is playing`}</p>}
            {phase === "choosing" && (isCurrent ? <div className="mt-8 flex gap-3"><button className="flex-1 rounded-xl bg-blue-600 py-4 font-bold" onClick={() => emitChoice("truth")}>🎯 Truth</button><button className="flex-1 rounded-xl bg-red-600 py-4 font-bold" onClick={() => emitChoice("dare")}>🔥 Dare</button></div> : <Waiting text={`${currentPlayer?.username} is choosing Truth or Dare...`} />)}
            {phase === "mode" && (isCurrent ? <div className="mt-8 grid gap-3 sm:grid-cols-3"><ModeButton icon="🎲" text="Random" onClick={() => chooseMode("random")} /><ModeButton icon="🤖" text="AI" onClick={() => chooseMode("ai")} /><ModeButton icon="👥" text="Players" onClick={() => chooseMode("players")} /></div> : <Waiting text={`${currentPlayer?.username} is choosing a question mode...`} />)}
            {phase === "playerQuestions" && <div className="mt-8"><h2 className="text-xl font-bold">Create a {choice} for {currentPlayer?.username}</h2>{!isCurrent && <form className="mt-4 flex gap-2" onSubmit={submitQuestion}><input value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={300} className="min-w-0 flex-1 rounded-lg bg-slate-800 px-3 py-3 outline-none ring-purple-500 focus:ring-2" placeholder="Type your question or challenge" /><button className="rounded-lg bg-purple-600 px-4 font-bold">Submit</button></form>}{isCurrent && <Waiting text="Waiting for the other players. The server will choose a prompt fairly." />}{playerQuestions.map((item) => <div key={item.id} className="mt-3 block w-full rounded-lg bg-slate-800 p-3 text-left"><span>{item.question}</span></div>)}</div>}
            {phase === "question" && <div className="mt-8"><div className="rounded-xl bg-slate-800 p-6"><p className="text-sm uppercase text-purple-300">{choice === "truth" ? "🎯 Truth" : "🔥 Dare"} for {currentPlayer?.username}</p><p className="mt-4 text-2xl font-bold">{question}</p></div>{isCurrent ? <button disabled={done} onClick={complete} className="mt-6 w-full rounded-xl bg-green-600 py-4 font-bold disabled:opacity-50">{done ? "Moving to next turn..." : "✅ Done"}</button> : <Waiting text={`Waiting for ${currentPlayer?.username} to complete the turn...`} />}</div>}
          </>}
          {gameOver && <div className="mt-10"><h2 className="text-center text-3xl font-bold">Game over</h2><p className="mt-2 text-center text-slate-400">{historyTotal} completed turns</p>{scoreboard.map((player, index) => <div key={player.userId || player._id} className="mt-3 flex justify-between rounded-lg bg-slate-800 p-4"><span>{index + 1}. {player.username}</span><span className="text-purple-300">{player.score || 0}</span></div>)}</div>}
          {!gameOver && isHost && <button className="mt-8 w-full rounded-lg border border-red-700 py-3 font-semibold text-red-300 hover:bg-red-950/40" onClick={() => socket.emit("endGame", { roomCode })}>End game</button>}
        </section>
        <aside><h2 className="mb-3 text-xl font-bold">Scoreboard</h2>{scoreboard.map((player, index) => <div key={player.userId || player._id} className={`mb-2 flex justify-between rounded-lg border p-4 ${player.score === leaderScore && leaderScore > 0 ? "border-yellow-500 bg-yellow-950/20" : "border-slate-800 bg-slate-900"}`}><span>{index === 0 && leaderScore > 0 ? "🏆" : index === 1 ? "🥈" : index === 2 ? "🥉" : ""} {index + 1}. {player.username}{player.score === leaderScore && leaderScore > 0 ? ` ${leaderCount > 1 ? "Joint Leader" : "Leader"}` : ""}</span><span className="text-purple-300">{player.score || 0}</span></div>)}</aside>
      </div>
      <section className="mt-6 rounded-2xl border border-slate-800 bg-slate-900 p-6"><div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-bold">Game history</h2><span className="text-sm text-slate-400">{historyTotal} completed {historyTotal === 1 ? "turn" : "turns"}</span></div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><FilterSelect label="Player" value={historyPlayer} onChange={updateFilter(setHistoryPlayer)} options={[{value:"all",label:"All players"}, ...historyPlayers.map((player) => ({value:player.userId, label:player.username}))]} /><FilterSelect label="Round" value={historyRound} onChange={updateFilter(setHistoryRound)} options={[{value:"all",label:"All rounds"}, ...Array.from({length:Math.max(round, 1)}, (_, index) => ({value:String(index + 1),label:`Round ${index + 1}`}))]} /><FilterSelect label="Type" value={historyType} onChange={updateFilter(setHistoryType)} options={[{value:"all",label:"Truth and Dare"},{value:"truth",label:"Truth"},{value:"dare",label:"Dare"}]} /><FilterSelect label="Mode" value={historyMode} onChange={updateFilter(setHistoryMode)} options={[{value:"all",label:"All modes"},{value:"random",label:"Random"},{value:"ai",label:"AI"},{value:"players",label:"Players"}]} /></div>{historyLoading && <p className="mt-5 text-slate-400">Loading history...</p>}{!historyLoading && historyError && <p className="mt-5 rounded-lg bg-red-950/40 p-3 text-red-300">{historyError}</p>}{!historyLoading && !historyError && history.length === 0 && <p className="mt-5 text-slate-400">No completed turns yet.</p>}{!historyLoading && !historyError && history.map((turn, index) => <article key={`${turn.completedAt}-${index}`} className="mt-4 rounded-xl bg-slate-800 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold">Round {turn.round} · {turn.player?.username || "Unknown player"}</h3><span className="text-sm text-green-300">+{turn.scoreAwarded || 0} point</span></div><p className="mt-2 text-sm uppercase text-purple-300">{turn.choice || "unknown"} · {turn.questionMode || "Question"}</p><p className="mt-3 text-lg">{turn.question || "No question recorded."}</p><time className="mt-3 block text-xs text-slate-500">{turn.completedAt ? new Date(turn.completedAt).toLocaleString() : ""}</time></article>)}<div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-700 pt-4"><button disabled={historyLoading || historyPage === 1} onClick={() => setHistoryPage((page) => page - 1)} className="rounded-lg bg-slate-800 px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40">Previous</button><span className="text-sm text-slate-400">Page {historyPage} of {historyPages}</span><button disabled={historyLoading || historyPage >= historyPages} onClick={() => setHistoryPage((page) => page + 1)} className="rounded-lg bg-slate-800 px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-40">Next</button></div></section>
    </div>
  </main>;
}

function ModeButton({ icon, text, onClick }) { return <button onClick={onClick} className="rounded-xl bg-slate-800 p-4 text-center font-bold hover:bg-purple-700"><span className="block text-2xl">{icon}</span>{text}</button>; }
function Waiting({ text }) { return <p className="mt-6 rounded-lg bg-slate-800 p-4 text-center text-slate-400">{text}</p>; }
function FilterSelect({ label, value, onChange, options }) { return <label className="text-sm text-slate-400">{label}<select value={value} onChange={onChange} className="mt-1 w-full rounded-lg bg-slate-800 p-2.5 text-white outline-none focus:ring-2 focus:ring-purple-500">{options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select></label>; }

export default Room;