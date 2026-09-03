import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthContext from "../context/AuthContextValue";
import { createRoom, joinRoom } from "../services/roomService";

function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);

  const [roomCode, setRoomCode] = useState("");

  const handleCreateRoom = async () => {
    try {
      const data = await createRoom();

      navigate(`/room/${data.room.roomCode}`);

    } catch (error) {
      alert(error.response?.data?.message || "Failed to create room");
    }
  };

  const handleJoinRoom = async () => {
    try {
      await joinRoom(roomCode);

      navigate(`/room/${roomCode}`);

    } catch (error) {
      alert(error.response?.data?.message || "Failed to join room");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center">

      <div className="w-full max-w-lg rounded-2xl bg-slate-900 p-8">

        <h1 className="text-4xl font-bold text-white">
          Welcome {user?.username} 👋
        </h1>

        <p className="mt-2 text-slate-400">
          Ready for another game?
        </p>

        <button
          onClick={handleCreateRoom}
          className="mt-8 w-full rounded-xl bg-purple-600 py-4 text-white hover:bg-purple-700"
        >
          Create Room
        </button>

        <div className="my-6 text-center text-slate-400">
          OR
        </div>

        <input
          type="text"
          placeholder="Enter Room Code"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
          className="w-full rounded-xl bg-slate-800 p-4 text-white"
        />

        <button
          onClick={handleJoinRoom}
          className="mt-4 w-full rounded-xl border border-purple-500 py-4 text-purple-400 hover:bg-purple-600 hover:text-white"
        >
          Join Room
        </button>

        <button
          onClick={handleLogout}
          className="mt-8 w-full rounded-xl bg-red-600 py-3 text-white hover:bg-red-700"
        >
          Logout
        </button>

      </div>

    </div>
  );
}

export default Dashboard;