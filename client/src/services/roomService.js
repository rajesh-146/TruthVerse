import api from "./api";

export const createRoom = async () => {
  const response = await api.post("/rooms/create");
  return response.data;
};

export const joinRoom = async (roomCode) => {
  const response = await api.post("/rooms/join", {
    roomCode,
  });

  return response.data;
};