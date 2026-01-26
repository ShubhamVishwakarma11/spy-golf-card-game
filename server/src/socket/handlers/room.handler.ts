import { initializeGameState } from "@/game/helpers/game.js";
import { games } from "@/server.js";
import { getEmptyGrid } from "@/utils/emptyGrid.js";

export const handleJoinRoom = async (
  socket: any,
  data: { code: string; username: string },
  callback: (response: any) => void
) => {
  const { username, code } = data;

  if (!username) {
    callback({ status: "error", message: "Invalid username" });
    return;
  }
  if (!code || code.length !== 6) {
    callback({ status: "error", message: "Invalid room code" });
    return;
  }

  let game = games.get(code);
  if (!game) {
    game = initializeGameState(code);
  }

  socket.data.user = { username, code };

  socket.join(code);

  game.players[username] = {
    username,
    grid: getEmptyGrid(),
    score: 0,
    card_in_hand: null,
    status: "ONLINE",
  };

  games.set(code, game);

  socket.to(code).emit("user:joined", { username, players: game.players });
  console.log(`${username} joined room: ${code}`);

  callback({
    status: "ok",
    data: { players: game.players },
  });
};

export const handleLeaveRoom = (socket: any) => {
  console.log("User disconnected:", socket.id);

  const user = socket.data.user;
  if (user && user.code && user.username) {
    const game = games.get(user.code);

    if (game) {
      delete game.players[user.username];
      socket.to(user.code).emit("user:left", {
        players: game.players,
        username: user.username,
      });
    }

    if (game && Object.keys(game.players).length === 0) {
      games.delete(user.code);
      console.log(`Game: ${user.code} deleted due to no players left.`);
    }
  }
};
