const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

const generateRoomCode = () => {
  let code = "";

  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length);
    code += characters[randomIndex];
  }

  return code;
};

export default generateRoomCode;