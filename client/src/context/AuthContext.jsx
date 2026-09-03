import { useEffect, useState } from "react";
import socket from "../socket/socket.js";
import AuthContext from "./AuthContextValue";

function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    return savedUser ? JSON.parse(savedUser) : null;
  });

  // Connect Socket.IO when authenticated
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!user || !token) {
      if (socket.connected) {
        socket.disconnect();
      }

      return;
    }

    // Give JWT to Socket.IO
    socket.auth = {
      token,
    };

    // Connect
    if (!socket.connected) {
      socket.connect();
    }

    socket.on("connect", () => {
      console.log("🟢 Socket connected:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.error("🔴 Socket connection error:", error.message);
    });

    return () => {
      socket.off("connect");
      socket.off("connect_error");
    };
  }, [user]);

  const login = (userData, token) => {
    setUser(userData);

    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    socket.disconnect();

    setUser(null);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export default AuthProvider;