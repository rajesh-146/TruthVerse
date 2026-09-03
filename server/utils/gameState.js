import mongoose from "mongoose";
import GameSession from "../models/GameSession.js";

const plain = (value) => value?.toObject ? value.toObject() : value;

export const createGameState = async (roomCode, players, hostId) => {
  if (!players?.length) return null;
  const gamePlayers = players.map(({ userId, username, score = 0 }) => ({ userId, username, score }));
  const game = await GameSession.findOneAndUpdate(
    { roomCode },
    { $set: { roomCode, players: gamePlayers, hostId, currentIndex: -1, currentPlayer: null, round: 1, currentChoice: null, questionMode: null, currentQuestion: null, phase: "spinning", playerQuestions: [], completedThisRound: 0, selectedThisRound: [], history: [], status: "active" } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  );
  return plain(game);
};

export const getGameState = async (roomCode) => plain(await GameSession.findOne({ roomCode, status: "active" }));

export const getAnyGameState = async (roomCode) => plain(await GameSession.findOne({ roomCode }));

export const selectNextPlayer = async (roomCode) => {
  const game = await GameSession.findOne({ roomCode, status: "active" });
  if (!game || !game.players.length) return null;
  if (game.selectedThisRound.length >= game.players.length) game.selectedThisRound = [];
  const available = game.players.map((_, index) => index).filter((index) => !game.selectedThisRound.includes(index));
  game.currentIndex = available[Math.floor(Math.random() * available.length)];
  game.currentPlayer = { userId: game.players[game.currentIndex].userId, username: game.players[game.currentIndex].username };
  game.selectedThisRound.push(game.currentIndex);
  game.phase = "choosing";
  game.currentChoice = null;
  game.questionMode = null;
  game.currentQuestion = null;
  game.playerQuestions = [];
  await game.save();
  return plain(game);
};

export const setChoice = async (roomCode, choice) => {
  const game = await GameSession.findOne({ roomCode, status: "active" });
  if (!game || game.phase !== "choosing") return null;
  game.currentChoice = choice;
  game.phase = "mode";
  await game.save();
  return plain(game);
};

export const setQuestionMode = async (roomCode, mode) => {
  const game = await GameSession.findOne({ roomCode, status: "active" });
  if (!game || game.phase !== "mode") return null;
  game.questionMode = mode;
  game.phase = mode === "players" ? "playerQuestions" : game.phase;
  await game.save();
  return plain(game);
};

export const addPlayerQuestion = async (roomCode, question, authorId) => {
  const game = await GameSession.findOne({ roomCode, status: "active" });
  if (!game || game.playerQuestions.some((item) => item.authorId.toString() === authorId.toString())) return null;
  game.playerQuestions.push({ id: `${authorId}-${Date.now()}-${Math.random()}`, question, authorId });
  await game.save();
  return game.playerQuestions.map(plain);
};

export const setQuestion = async (roomCode, question) => {
  const game = await GameSession.findOne({ roomCode, status: "active" });
  if (!game || !game.currentChoice || game.phase === "question") return null;
  game.currentQuestion = question;
  game.phase = "question";
  await game.save();
  return plain(game);
};

export const completeCurrentTurn = async (roomCode) => {
  const session = await mongoose.startSession();
  let completedGame = null;

  try {
    await session.withTransaction(async () => {
      const game = await GameSession.findOne({ roomCode, status: "active", phase: "question" }).session(session);
      if (!game || !game.currentPlayer) return;
      const player = game.players[game.currentIndex];
      game.history.push({ round: game.round, player: game.currentPlayer, choice: game.currentChoice, questionMode: game.questionMode, question: game.currentQuestion, completedAt: new Date(), scoreAwarded: 1 });
      player.score = (player.score || 0) + 1;
      game.completedThisRound++;
      if (game.completedThisRound >= game.players.length) { game.completedThisRound = 0; game.round++; }
      if (game.selectedThisRound.length >= game.players.length) game.selectedThisRound = [];
      const available = game.players.map((_, index) => index).filter((index) => !game.selectedThisRound.includes(index));
      game.currentIndex = available[Math.floor(Math.random() * available.length)];
      game.currentPlayer = { userId: game.players[game.currentIndex].userId, username: game.players[game.currentIndex].username };
      game.selectedThisRound.push(game.currentIndex);
      game.phase = "choosing";
      game.currentChoice = null;
      game.questionMode = null;
      game.currentQuestion = null;
      game.playerQuestions = [];
      await game.save({ session });
      completedGame = plain(game);
    });
  } finally {
    await session.endSession();
  }

  return completedGame;
};

export const removeGameState = async (roomCode) => GameSession.deleteOne({ roomCode });

export const finishGame = async (roomCode) => {
  const game = await GameSession.findOneAndUpdate(
    { roomCode, status: "active" },
    { $set: { status: "finished", phase: "gameOver" } },
    { returnDocument: "after" }
  );
  return plain(game);
};