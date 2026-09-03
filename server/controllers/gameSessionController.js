import Room from "../models/Room.js";
import GameSession from "../models/GameSession.js";

export const getGameHistory = async (req, res) => {
  try {
    const roomCode = req.params.roomCode?.trim().toUpperCase();
    const room = await Room.findOne({ roomCode }).select("players");

    if (!room) {
      return res.status(404).json({ success: false, message: "Room not found" });
    }

    const isMember = room.players.some(
      (playerId) => playerId.toString() === req.user.id.toString()
    );

    if (!isMember) {
      return res.status(403).json({ success: false, message: "You are not a member of this room" });
    }

    const session = await GameSession.findOne({ roomCode }).lean();

    if (!session) {
      return res.status(404).json({ success: false, message: "Game session not found" });
    }

    const history = [...session.history].reverse();
    const playerId = req.query.playerId?.trim();
    const round = Number.parseInt(req.query.round, 10);
    const type = req.query.type?.toLowerCase();
    const mode = req.query.mode?.toLowerCase();
    const filteredHistory = history.filter((turn) => {
      if (playerId && turn.player?.userId?.toString() !== playerId) return false;
      if (Number.isInteger(round) && turn.round !== round) return false;
      if (type && turn.choice !== type) return false;
      if (mode && turn.questionMode !== mode) return false;
      return true;
    });
    const page = Math.max(Number.parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 50, 1), 100);
    const totalTurns = filteredHistory.length;
    const start = (page - 1) * limit;

    res.status(200).json({
      success: true,
      roomCode: session.roomCode,
      round: session.round,
      totalTurns,
      players: session.players.map(({ userId, username, score }) => ({
        userId,
        username,
        score,
      })),
      history: filteredHistory.slice(start, start + limit).map((turn) => ({
        round: turn.round,
        player: {
          userId: turn.player?.userId,
          username: turn.player?.username,
        },
        choice: turn.choice,
        questionMode: turn.questionMode,
        question: turn.question,
        scoreAwarded: turn.scoreAwarded,
        completedAt: turn.completedAt,
      })),
      pagination: {
        page,
        limit,
        totalPages: Math.ceil(totalTurns / limit),
      },
    });
  } catch (error) {
    console.error("Get game history error:", error);
    res.status(500).json({ success: false, message: "Failed to load game history" });
  }
};