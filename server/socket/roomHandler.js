import User from "../models/User.js";
import Room from "../models/Room.js";
import GameSession from "../models/GameSession.js";
import { getAnyGameState } from "../utils/gameState.js";

const rooms = {};

global.rooms = rooms;

const roomHandler = (io, socket) => {

  // JOIN ROOM

  socket.on("joinRoom", async ({ roomCode }) => {
    try {
      const normalizedRoomCode = roomCode
        .trim()
        .toUpperCase();

      const room = await Room.findOne({
        roomCode: normalizedRoomCode,
      });

      if (!room) {
        return socket.emit("socketError", {
          message: "Room not found",
        });
      }

      // Logged-in user from socket authentication
      const userId = socket.user?.id;

      if (!userId) {
        return socket.emit("socketError", {
          message: "User authentication required",
        });
      }

      // Make sure user belongs to this room
      const isPlayer = room.players.some(
        (player) =>
          player.toString() === userId.toString()
      );

      if (!isPlayer) {
        return socket.emit("socketError", {
          message: "You are not a player in this room",
        });
      }

      // Get user details
      const user = await User.findById(userId).select(
        "username email avatar"
      );

      if (!user) {
        return socket.emit("socketError", {
          message: "User not found",
        });
      }

      // Join Socket.IO room
      socket.join(normalizedRoomCode);

      // Create memory room
      if (!rooms[normalizedRoomCode]) {
        rooms[normalizedRoomCode] = [];
      }

      // Check existing player
      const exists = rooms[normalizedRoomCode].find(
        (player) =>
          player.userId.toString() ===
          user._id.toString()
      );

      if (exists) {
        // Reconnection / refresh
        exists.socketId = socket.id;
        exists.connected = true;

        console.log(
          `${user.username} reconnected to room: ${normalizedRoomCode}`
        );
      } else {
        rooms[normalizedRoomCode].push({
          userId: user._id.toString(),
          username: user.username,
          avatar: user.avatar || "",
          socketId: socket.id,
          connected: true,

          isHost:
            room.host.toString() ===
            user._id.toString(),

          ready: false,
          score: 0,
        });
      }

      // If this user is the current DB host,
      // make sure memory also knows they are host.

      rooms[normalizedRoomCode].forEach(
        (player) => {
          player.isHost =
            player.userId.toString() ===
            room.host.toString();
        }
      );

      // Send players
      io.to(normalizedRoomCode).emit(
        "roomPlayers",
        rooms[normalizedRoomCode]
      );

      // Confirm join
      socket.emit("roomJoined", {
        roomCode: normalizedRoomCode,
        players: rooms[normalizedRoomCode],
      });

      // RESTORE EXISTING GAME

      const game = await getAnyGameState(
        normalizedRoomCode
      );

      if (game) {
        socket.emit(
          "roomPlayers",
          game.players
        );

        // Finished game
        if (game.status === "finished") {
          socket.emit("gameEnded", {
            players: game.players,
            history: game.history,
            round: game.round,
          });

          return;
        }

        // Active game
        socket.emit("gameStarted", {
          round: game.round,
          hostId: game.hostId,
        });

        // Restore current turn
        socket.emit("wheelSpin", {
          currentPlayer: game.currentPlayer,
          round: game.round,
          players: game.players,
        });

        // Restore Truth/Dare mode
        if (game.phase === "mode") {
          socket.emit("questionMode", {
            type: game.currentChoice,
            player: game.currentPlayer,
            round: game.round,
          });
        }

        // Restore player questions
        if (game.phase === "playerQuestions") {
          socket.emit(
            "playerQuestionsUpdated",
            {
              questions: game.playerQuestions,
              player: game.currentPlayer,
            }
          );
        }

        // Restore active question
        if (game.phase === "question") {
          socket.emit("questionReceived", {
            type: game.currentChoice,
            question: game.currentQuestion,
            player: game.currentPlayer,
            round: game.round,
          });
        }
      }

      console.log(
        `${user.username} joined room: ${normalizedRoomCode}`
      );

      console.log(
        "Players:",
        rooms[normalizedRoomCode].map(
          (player) => player.username
        )
      );
    } catch (error) {
      console.error(
        "Join Room Socket Error:",
        error
      );

      socket.emit("socketError", {
        message: "Failed to join room",
      });
    }
  });

  // DISCONNECT

  socket.on("disconnect", async () => {
    try {
      const userId = socket.user?.id;

      if (!userId) return;

      for (const roomCode in rooms) {
        const roomPlayers = rooms[roomCode];

        const disconnectedPlayer =
          roomPlayers.find(
            (player) =>
              player.socketId === socket.id
          );

        if (!disconnectedPlayer) continue;

        disconnectedPlayer.connected = false;
        disconnectedPlayer.socketId = null;

        console.log(
          `${disconnectedPlayer.username} disconnected from ${roomCode}`
        );

        const room = await Room.findOne({
          roomCode,
        });

        if (!room) continue;

        // HOST DISCONNECTED

        const wasHost =
          room.host.toString() ===
          disconnectedPlayer.userId.toString();

        if (wasHost) {
          // Find another connected player
          const newHost =
            roomPlayers.find(
              (player) =>
                player.connected &&
                player.userId.toString() !==
                  disconnectedPlayer.userId.toString()
            );

          if (newHost) {
            // Update Room document
            room.host = newHost.userId;
            await room.save();

            // Update memory
            roomPlayers.forEach(
              (player) => {
                player.isHost =
                  player.userId.toString() ===
                  newHost.userId.toString();
              }
            );

            // Update active GameSession
            const game =
              await getAnyGameState(roomCode);

            if (
              game &&
              game.status === "active"
            ) {
              await GameSession.updateOne(
                {
                  roomCode,
                  status: "active",
                },
                {
                  $set: {
                    hostId: newHost.userId,
                  },
                }
              );

              console.log(
                `New host: ${newHost.username}`
              );

              // Notify clients
              io.to(roomCode).emit(
                "hostChanged",
                {
                  hostId: newHost.userId,
                  username: newHost.username,
                }
              );
            }
          }
        }

        io.to(roomCode).emit(
          "roomPlayers",
          roomPlayers
        );

        const hasConnectedPlayer =
          roomPlayers.some(
            (player) => player.connected
          );

        if (!hasConnectedPlayer) {
          delete rooms[roomCode];

          console.log(
            `Removed empty room memory: ${roomCode}`
          );
        }
      }
    } catch (error) {
      console.error(
        "Disconnect handling error:",
        error
      );
    }
  });
};

export default roomHandler;