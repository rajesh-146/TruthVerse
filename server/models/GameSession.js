import mongoose from "mongoose";

const playerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  username: { type: String, required: true },
  score: { type: Number, default: 0 },
}, { _id: false });

const currentPlayerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  username: String,
}, { _id: false });

const turnSchema = new mongoose.Schema({
  round: Number,
  player: currentPlayerSchema,
  choice: { type: String, enum: ["truth", "dare"] },
  questionMode: { type: String, enum: ["random", "ai", "players"] },
  question: String,
  completedAt: { type: Date, default: Date.now },
  scoreAwarded: { type: Number, default: 0 },
}, { _id: false });

const gameSessionSchema = new mongoose.Schema({
  roomCode: { type: String, required: true, unique: true, index: true },
  players: { type: [playerSchema], required: true },
  hostId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  currentPlayer: currentPlayerSchema,
  currentIndex: { type: Number, default: -1 },
  round: { type: Number, default: 1 },
  currentChoice: { type: String, enum: ["truth", "dare", null], default: null },
  questionMode: { type: String, enum: ["random", "ai", "players", null], default: null },
  currentQuestion: { type: String, default: null },
  phase: { type: String, default: "spinning", index: true },
  playerQuestions: { type: [{ id: String, question: String, authorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" } }], default: [] },
  completedThisRound: { type: Number, default: 0 },
  selectedThisRound: { type: [Number], default: [] },
  history: { type: [turnSchema], default: [] },
  status: { type: String, enum: ["active", "finished"], default: "active", index: true },
}, { timestamps: true });

gameSessionSchema.index({ roomCode: 1, status: 1 });

export default mongoose.model("GameSession", gameSessionSchema);