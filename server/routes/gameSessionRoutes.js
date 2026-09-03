import express from "express";
import auth from "../middleware/authMiddleware.js";
import { getGameHistory } from "../controllers/gameSessionController.js";

const router = express.Router();

router.get("/:roomCode/history", auth, getGameHistory);

export default router;