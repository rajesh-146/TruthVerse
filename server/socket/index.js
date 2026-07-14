import roomHandler from "./roomHandler.js";
import gameHandler from "./gameHandler.js";

const initializeSocket = (io) => {

  io.on("connection", (socket) => {

    console.log(`🟢 ${socket.id}`);

    roomHandler(io, socket);
    gameHandler(io, socket);

    socket.on("disconnect", () => {

      console.log(`🔴 ${socket.id}`);

    });

  });

};

export default initializeSocket;