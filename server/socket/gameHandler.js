import Room from "../models/Room.js";
import { createGameState, getGameState, selectNextPlayer, setChoice, setQuestionMode, addPlayerQuestion, setQuestion, completeCurrentTurn, finishGame } from "../utils/gameState.js";
import { getRandomTruth, getRandomDare } from "../utils/questions.js";
import { generateChallenge } from "../services/aiService.js";

const normalize = (roomCode) => typeof roomCode === "string" ? roomCode.trim().toUpperCase() : "";
const fail = (socket, message) => socket.emit("socketError", { message });
const isCurrent = (game, socket) => game?.currentPlayer?.userId?.toString() === socket.user?.id?.toString();
const broadcastTurn = (io, code, game) => io.to(code).emit("wheelSpin", { currentPlayer: game.currentPlayer, round: game.round, players: game.players });

const gameHandler = (io, socket) => {
  socket.on("startGame", async ({ roomCode } = {}) => {
    const code = normalize(roomCode);
    try {
      const room = await Room.findOne({roomCode: code,}).populate("players", "username email avatar");

      if (!room) {return fail(socket, "Room not found");}

      if (room.host.toString() !==socket.user.id.toString()) {return fail(socket,"Only the host can start the game");}
      const claimedRoom = await Room.findOneAndUpdate({roomCode: code,status: "waiting",},{$set: {status: "playing",},},{returnDocument: "after",});

      if (!claimedRoom) {return fail(socket,"Game has already started");}
      const connected = [...(io.sockets.adapter.rooms.get(code) || [])].map((id) => io.sockets.sockets.get(id)).filter((item) => item?.user?.id);
      const players = connected.map((item) => room.players.find((player) => player._id.toString() === item.user.id.toString())).filter(Boolean).map((player) => ({ userId: player._id, username: player.username, score: 0 }));
      if (players.length < 2) return fail(socket, "At least 2 players must be connected");
      await createGameState(code, players, room.host);
      const game = await selectNextPlayer(code);
      io.to(code).emit("gameStarted", { round: game.round, hostId: game.hostId });
      io.to(code).emit("roomPlayers", game.players);
      broadcastTurn(io, code, game);
    } catch (error) { console.error("Start game error:", error); fail(socket, "Failed to start game"); }
  });

  socket.on("chooseTruth", ({ roomCode } = {}) => chooseType(io, socket, roomCode, "truth"));
  socket.on("chooseDare", ({ roomCode } = {}) => chooseType(io, socket, roomCode, "dare"));

  socket.on("questionModeSelected", async ({ roomCode, mode } = {}) => {
    const code = normalize(roomCode); const game = await getGameState(code);
    if (!game || !isCurrent(game, socket)) return fail(socket, "It is not your turn");
    if (game.phase !== "mode" || !["random", "ai", "players"].includes(mode)) return fail(socket, "Invalid question mode");
    const updated = await setQuestionMode(code, mode);
    if (mode === "players") return io.to(code).emit("playerQuestionsUpdated", { questions: updated.playerQuestions, player: updated.currentPlayer });
    const question = mode === "ai" ? await generateChallenge(updated.currentChoice, updated.currentPlayer.username) : updated.currentChoice === "truth" ? getRandomTruth() : getRandomDare();
    await publishQuestion(io, code, question);
  });

  socket.on("submitPlayerQuestion", async ({ roomCode, question } = {}) => {
    const code = normalize(roomCode); const game = await getGameState(code);
    if (!game || game.phase !== "playerQuestions") return fail(socket, "Player questions are not open");
    if (isCurrent(game, socket)) return fail(socket, "The selected player cannot submit a question");
    if (typeof question !== "string" || question.trim().length < 3 || question.trim().length > 300) return fail(socket, "Enter a question between 3 and 300 characters");
    const questions = await addPlayerQuestion(code, question.trim(), socket.user.id);
    if (!questions) return fail(socket, "You already submitted a question for this turn");
    io.to(code).emit("playerQuestionsUpdated", { questions, player: game.currentPlayer });
    if (questions.length >= game.players.length - 1) await publishQuestion(io, code, questions[Math.floor(Math.random() * questions.length)].question);
  });

  socket.on("completeTurn", async ({ roomCode } = {}) => {
    const code = normalize(roomCode); const game = await getGameState(code);
    if (!game || !isCurrent(game, socket)) return fail(socket, "It is not your turn");
    if (game.phase !== "question") return fail(socket, "There is no active question");
    const updated = await completeCurrentTurn(code);
    if (!updated) return fail(socket, "Turn has already been completed");
    io.to(code).emit("roomPlayers", updated.players);
    io.to(code).emit("turnCompleted", { players: updated.players, round: updated.round });
    broadcastTurn(io, code, updated);
  });

  socket.on("endGame", async ({ roomCode } = {}) => {
    const code = normalize(roomCode); const game = await getGameState(code);
    if (!game) return fail(socket, "Game has not started");
    if (game.hostId.toString() !== socket.user?.id?.toString()) return fail(socket, "Only the host can end the game");
    const finished = await finishGame(code);
    if (!finished) return fail(socket, "Game has already ended");
    await Room.updateOne({ roomCode: code }, { $set: { status: "finished" } });
    io.to(code).emit("gameEnded", { players: finished.players, history: finished.history, round: finished.round });
  });
};

async function chooseType(io, socket, roomCode, type) {
  const code = normalize(roomCode); const game = await getGameState(code);
  if (!game || !isCurrent(game, socket)) return fail(socket, "It is not your turn");
  if (game.phase !== "choosing") return fail(socket, "Truth or Dare has already been chosen");
  const updated = await setChoice(code, type);
  io.to(code).emit("questionMode", { type, player: updated.currentPlayer, round: updated.round });
}

async function publishQuestion(io, code, question) {
  const game = await setQuestion(code, question);
  if (!game) return;
  io.to(code).emit("questionReceived", { type: game.currentChoice, question, player: game.currentPlayer, round: game.round });
}

export default gameHandler;