const initLobby = (lobbies: Map<string, any>, code: string) => {
  lobbies.set(code, {
    players: [],
    gameStatus: "waiting",
    settings: {},
  });

  return lobbies.get(code);
};

export const handleJoinRoom = async (
  socket: any,
  lobbies: Map<string, any>,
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

  let lobby = lobbies.get(code);
  if (!lobby) {
    lobby = initLobby(lobbies, code);
  }

  socket.data.user = { username, code };

  socket.join(code);

  lobby.players.push({ username, status: "online" });

  socket.to(code).emit("user:joined", { username, players: lobby.players });
  console.log(`${username} joined room: ${code}`);

  callback({
    status: "ok",
    data: { players: lobby.players },
  });
};

export const handleLeaveRoom = (socket: any, lobbies: Map<string, any>) => {
  console.log("User disconnected:", socket.id);

  const user = socket.data.user;
  if (user && user.code && user.username) {
    const lobby = lobbies.get(user.code);

    if (lobby) {
      lobby.players = lobby.players.filter(
        (player: any) => player.username !== user.username
      );
      socket.to(user.code).emit("user:left", {
        players: lobby.players,
        username: user.username,
      });
    }

    if (lobby && lobby.players.length === 0) {
      lobbies.delete(user.code);
      console.log(`Lobby ${user.code} deleted due to no players left.`);
    }
  }
};
