import express from "express";

import auth from "../middleware/authMiddleware.js";

import {
  createRoom,
  joinRoom,
  getRoom,
  leaveRoom,
  startGame,
} from "../controllers/roomController.js";

const router = express.Router();

// Create Room
router.post("/create", auth, createRoom);

// Join Room
router.post("/join", auth, joinRoom);

// Get Room Details
router.get("/:roomCode", auth, getRoom);

// Leave Room
router.post("/:roomCode/leave", auth, leaveRoom);

// Start Game
router.post("/:roomCode/start", auth, startGame);

export default router;