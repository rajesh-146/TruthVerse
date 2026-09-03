import roomHandler from "./roomHandler.js";
import gameHandler from "./gameHandler.js";
import socketAuth from "./socket.js";

const initializeSocket = (io) => {
  // Authenticate every socket connection
  io.use(socketAuth);

  io.on("connection", (socket) => {
    console.log(`Socket connected: ${socket.id}`);
    console.log(`User ID: ${socket.user.id}`);

    roomHandler(io, socket);
    gameHandler(io, socket);

    socket.on("disconnect", () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};

export default initializeSocket;