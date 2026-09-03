import Room from "../models/Room.js";
import generateRoomCode from "../utils/generateRoomCode.js";

// Create Room
export const createRoom = async (req, res) => {
  try {
    const hostId = req.user.id;

    let roomCode = generateRoomCode();

    // Make sure room code is unique
    while (await Room.findOne({ roomCode })) {
      roomCode = generateRoomCode();
    }

    const room = await Room.create({
      roomCode,
      host: hostId,
      players: [hostId],
    });

    res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Join Room
export const joinRoom = async (req, res) => {
  try {
    const { roomCode } = req.body;
    const userId = req.user.id;

    if (!roomCode) {
      return res.status(400).json({
        success: false,
        message: "Room code is required",
      });
    }

    const normalizedRoomCode = roomCode.trim().toUpperCase();

    const room = await Room.findOne({
      roomCode: normalizedRoomCode,
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    // Don't allow joining a game that already started
    if (room.status !== "waiting") {
      return res.status(400).json({
        success: false,
        message: "Game has already started",
      });
    }

    // Check if user already joined
    const alreadyJoined = room.players.some(
      (player) => player.toString() === userId.toString()
    );

    if (alreadyJoined) {
      return res.status(400).json({
        success: false,
        message: "Already joined this room",
      });
    }

    // Check room capacity
    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({
        success: false,
        message: "Room is full",
      });
    }

    // Add player
    room.players.push(userId);

    await room.save();

    res.status(200).json({
      success: true,
      message: "Joined room successfully",
      room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Room
export const getRoom = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const userId = req.user.id;

    const room = await Room.findOne({
      roomCode: roomCode.trim().toUpperCase(),
    })
      .populate("host", "username avatar")
      .populate("players", "username avatar")

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const isMember = room.players.some(
      (player) => player._id.toString() === userId.toString()
    );

    if (!isMember) {
      return res.status(403).json({
        success: false,
        message: "You are not a member of this room",
      });
    }

    res.status(200).json({
      success: true,
      room,
    });
  } catch (error) {
    console.error("Get room error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to get room",
    });
  }
};

// Leave Room
export const leaveRoom = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const userId = req.user.id;

    const room = await Room.findOne({
      roomCode: roomCode.trim().toUpperCase(),
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    const isPlayer = room.players.some(
      (player) => player.toString() === userId.toString()
    );

    if (!isPlayer) {
      return res.status(400).json({
        success: false,
        message: "You are not in this room",
      });
    }

    // Remove player
    room.players = room.players.filter(
      (player) => player.toString() !== userId.toString()
    );

    // If host leaves
    if (room.host.toString() === userId.toString()) {
      // Delete room if no players remain
      if (room.players.length === 0) {
        await Room.deleteOne({ _id: room._id });

        return res.status(200).json({
          success: true,
          message: "Room deleted because host left",
        });
      }

      // Transfer host to first remaining player
      room.host = room.players[0];
    }

    await room.save();

    res.status(200).json({
      success: true,
      message: "Left room successfully",
      room,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Start Game
export const startGame = async (req, res) => {
  try {
    const { roomCode } = req.params;
    const userId = req.user.id;

    const normalizedRoomCode = roomCode.trim().toUpperCase();

    // Atomically claim the transition from waiting -> playing.
    // This prevents two simultaneous start requests.
    const room = await Room.findOneAndUpdate(
      {
        roomCode: normalizedRoomCode,
        host: userId,
        status: "waiting",
        $expr: {
          $gte: [{ $size: "$players" }, 2],
        },
      },
      {
        $set: {
          status: "playing",
          currentTurn: 0,
          currentRound: 1,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (room) {
      return res.status(200).json({
        success: true,
        message: "Game started successfully",
        room,
      });
    }

    // Give a useful error when the atomic update didn't happen.
    const existingRoom = await Room.findOne({
      roomCode: normalizedRoomCode,
    }).select("host status players");

    if (!existingRoom) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    if (existingRoom.host.toString() !== userId.toString()) {
      return res.status(403).json({
        success: false,
        message: "Only the host can start the game",
      });
    }

    if (existingRoom.status !== "waiting") {
      return res.status(400).json({
        success: false,
        message: "Game has already started",
      });
    }

    if (existingRoom.players.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 players are required to start the game",
      });
    }

    return res.status(409).json({
      success: false,
      message: "Game could not be started. Please try again",
    });
  } catch (error) {
    console.error("Start game error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to start game",
    });
  }
};