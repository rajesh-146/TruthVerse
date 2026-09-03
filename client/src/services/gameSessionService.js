import api from "./api";

export const getGameHistory = async (roomCode, params = {}) => {
  const response = await api.get(`/game-sessions/${roomCode}/history`, { params });
  return response.data;
};