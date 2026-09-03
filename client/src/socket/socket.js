import { io } from "socket.io-client";

const getToken = () => {
  return localStorage.getItem("token");
};

const socket = io(
  import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
  {
    autoConnect: false,

    auth: (cb) => {
      cb({
        token: getToken(),
      });
    },
  }
);

export default socket;