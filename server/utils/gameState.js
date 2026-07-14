const gameStates = {};

export const createGameState = (roomCode, players) => {
  const randomIndex = Math.floor(Math.random() * players.length);

  gameStates[roomCode] = {
    roomCode,
    players,
    currentIndex: randomIndex,
    currentPlayer: players[randomIndex],
    round: 1,
    started: true,
    history: [],
  };
};

export const getGameState = (roomCode) => {
  return gameStates[roomCode];
};

export const nextTurn = (roomCode) => {
  const game = gameStates[roomCode];

  if (!game) return null;

  game.currentIndex++;

  if (game.currentIndex >= game.players.length) {
    game.currentIndex = 0;
    game.round++;
  }

  game.currentPlayer = game.players[game.currentIndex];

  return game;
};

export const removeGameState = (roomCode) => {
  delete gameStates[roomCode];
};