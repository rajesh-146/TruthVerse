import {
  createGameState,
  getGameState,
  nextTurn,
} from "../utils/gameState.js";

const gameHandler = (io, socket) => {
  socket.on("startGame", ({ roomCode }) => {
    const room = io.sockets.adapter.rooms.get(roomCode);

    if (!room) return;

    const players = [...room];

    createGameState(roomCode, players);

    const game = getGameState(roomCode);

    io.to(roomCode).emit("gameStarted", {
      currentPlayer: game.currentPlayer,
      round: game.round,
    });

    console.log("Game Started:", roomCode);
  });

  socket.on("nextTurn", ({ roomCode }) => {
    const game = nextTurn(roomCode);

    if (!game) return;

    io.to(roomCode).emit("turnChanged", {
      currentPlayer: game.currentPlayer,
      round: game.round,
    });

    console.log("Next Turn:", roomCode);
  });
};

export default gameHandler;