import dotenv from "dotenv";
import http from "http";
import { Server } from "socket.io";

import app from "./app.js";
import connectDB from "./config/db.js";
import socketAuth from "./socket/socket.js";
import initializeSocket from "./socket/index.js";

dotenv.config();

const PORT = process.env.PORT || 5000;

await connectDB();

const server = http.createServer(app);

export const io = new Server(server, {
  cors: {
    origin: (
      process.env.CLIENT_ORIGINS ||
      "http://localhost:5173,http://localhost:5174,http://127.0.0.1:5173,http://127.0.0.1:5174"
    )
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean),

    methods: ["GET", "POST"],
  },
});

//Authenticate every Socket.IO connection
io.use(socketAuth);

//Initialize socket handlers
initializeSocket(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});