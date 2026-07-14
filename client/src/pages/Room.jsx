import { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";

import socket from "../socket/socket";
import { AuthContext } from "../context/AuthContext";

function Room() {
  const { roomCode } = useParams();
  const { user } = useContext(AuthContext);

  const [players, setPlayers] = useState([]);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [round, setRound] = useState(1);

  useEffect(() => {
    if (!user) return;

    socket.emit("joinRoom", {
      roomCode,
      user,
    });

    const handleRoomPlayers = (players) => {
      setPlayers(players);
    };

    const handleGameStarted = (data) => {
      setGameStarted(true);
      setCurrentPlayer(data.currentPlayer);
      setRound(data.round);
    };

    const handleTurnChanged = (data) => {
      setCurrentPlayer(data.currentPlayer);
      setRound(data.round);
    };

    socket.on("roomPlayers", handleRoomPlayers);
    socket.on("gameStarted", handleGameStarted);
    socket.on("turnChanged", handleTurnChanged);

    return () => {
      socket.off("roomPlayers", handleRoomPlayers);
      socket.off("gameStarted", handleGameStarted);
      socket.off("turnChanged", handleTurnChanged);
    };
  }, [roomCode, user]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl p-10">

        {/* Room Title */}
        <h1 className="text-5xl font-bold">
          Room {roomCode}
        </h1>

        {/* Copy Room Code */}
        <div className="mt-4 flex items-center gap-4">
          <span className="rounded-lg bg-slate-800 px-4 py-2">
            {roomCode}
          </span>

          <button
            onClick={() => navigator.clipboard.writeText(roomCode)}
            className="rounded-lg bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
          >
            Copy
          </button>
        </div>

        <p className="mt-4 text-slate-400">
          Waiting for players...
        </p>

        {/* Players */}
        <h2 className="mt-10 mb-6 text-2xl font-bold">
          Players ({players.length})
        </h2>

        <div className="grid gap-4 md:grid-cols-2">
          {players.map((player) => (
            <div
              key={player.userId}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div>
                <h2 className="text-lg font-semibold">
                  {player.username}

                  {player.isHost && (
                    <span className="ml-2 rounded bg-yellow-500 px-2 py-1 text-xs font-bold text-black">
                      HOST
                    </span>
                  )}
                </h2>

                <p className="text-sm text-slate-400">
                  {player.ready ? "Ready ✅" : "Waiting..."}
                </p>
              </div>

              <div className="text-right">
                <p className="text-purple-400">
                  Score: {player.score}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="mt-10 flex flex-wrap justify-center gap-4">

          <button
            className="rounded-xl bg-green-600 px-8 py-4 font-semibold text-white hover:bg-green-700"
          >
            Ready
          </button>

          <button
            onClick={() =>
              socket.emit("startGame", {
                roomCode,
              })
            }
            className="rounded-xl bg-purple-600 px-8 py-4 font-semibold text-white hover:bg-purple-700"
          >
            Start Game
          </button>

          <button
            onClick={() =>
              socket.emit("nextTurn", {
                roomCode,
              })
            }
            className="rounded-xl bg-blue-600 px-8 py-4 font-semibold text-white hover:bg-blue-700"
          >
            Next Turn
          </button>

        </div>

        {/* Game Started */}
        {gameStarted && (
          <div className="mt-10 rounded-xl bg-green-600 p-6 text-center text-3xl font-bold">
            🎉 Game Started
          </div>
        )}

        {/* Current Turn */}
        {gameStarted && (
          <div className="mt-8 rounded-xl bg-slate-900 p-6">

            <h2 className="text-2xl font-bold">
              Current Turn
            </h2>

            <p className="mt-3 text-xl text-purple-400">
               {currentPlayer?.username}
            </p>

            <h2 className="mt-6 text-xl">
              Round {round}
            </h2>

          </div>
        )}

      </div>
    </div>
  );
}

export default Room;