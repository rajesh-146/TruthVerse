import Room from "../models/Room.js";
import generateRoomCode from "../utils/generateRoomCode.js";

export const createRoom = async (req, res) => {
  try {
    const hostId = req.user.id;

    let roomCode = generateRoomCode();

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
      room,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

//

export const joinRoom = async (req, res) => {
  try {
    const { roomCode } = req.body;

    const userId = req.user.id;

    const room = await Room.findOne({ roomCode });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Room not found",
      });
    }

    if (room.players.includes(userId)) {
      return res.status(400).json({
        success: false,
        message: "Already joined",
      });
    }

    if (room.players.length >= room.maxPlayers) {
      return res.status(400).json({
        success: false,
        message: "Room is full",
      });
    }

    room.players.push(userId);

    await room.save();

    res.status(200).json({
      success: true,
      room,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};