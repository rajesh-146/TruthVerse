const rooms = {};
global.rooms = rooms;

const roomHandler = (io, socket) => {
  socket.on("joinRoom", ({ roomCode, user }) => {

  socket.join(roomCode);

  if (!rooms[roomCode]) {
    rooms[roomCode] = [];
  }

  const exists = rooms[roomCode].find(
    (player) => player.userId === user._id
  );

  if (!exists) {
    rooms[roomCode].push({
      userId: user._id,
      username: user.username,
      socketId: socket.id,
      isHost: rooms[roomCode].length === 0,
      ready: false,
      score: 0,
    });
  }

  io.to(roomCode).emit("roomPlayers", rooms[roomCode]);
});

  socket.on("disconnect", () => {
    for (const roomCode in rooms) {
      rooms[roomCode] = rooms[roomCode].filter(
        (player) => player.socketId !== socket.id
      );

      io.to(roomCode).emit("roomPlayers", rooms[roomCode]);

      // Remove empty rooms
      if (rooms[roomCode].length === 0) {
        delete rooms[roomCode];
      }
    }
  });
};

export default roomHandler;