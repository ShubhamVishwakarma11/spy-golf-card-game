import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { createServer } from "http";

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env["PORT"] || 8080;
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:3000"],
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const lobbies = new Map<string, any>();

const initLobby = (code: string) => {
  lobbies.set(code, {
    players: [],
    gameStatus: "waiting",
    settings: {},
  });

  return lobbies.get(code);
};

// Socket.io connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // ROOM HANDLERS
  socket.on("room:join", (data, callback) => {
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
      lobby = initLobby(code);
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
  });

  socket.on("user:ready", (data, callback) => {
    const user = socket.data.user;
    if (!user || !user.code || !user.username) {
      callback({ status: "error", message: "User not in a room" });
      return;
    }

    const lobby = lobbies.get(user.code);

    if (lobby) {
      const player = lobby.players.find(
        (p: any) => p.username === user.username
      );

      if (player) {
        player.status = "ready";

        if (lobby.players.every((p: any) => p.status === "ready")) {
          lobby.gameStatus = "game_active";
        }
        socket.to(user.code).emit("user:ready", {
          username: user.username,
          players: lobby.players,
          status: lobby.gameStatus,
        });
        console.log(`${user.username} is ready in room: ${user.code}`);
        callback({
          status: "ok",
          data: {
            players: lobby.players,
            username: user.username,
            status: lobby.gameStatus,
          },
        });
      } else {
        callback({ status: "error", message: "Player not found in lobby" });
      }
    } else {
      callback({ status: "error", message: "Lobby not found" });
    }
  });

  socket.on("message:send", (data) => {
    const user = socket.data.user;
    if (!user || !user.code || !user.username) return;

    const msg = data.text;

    socket
      .to(user.code)
      .emit("message:receive", { id: socket.id, msg, username: user.username });
  });

  socket.on("disconnect", () => {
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
  });
});

// Health check endpoint
app.get("/ping", (req, res) => {
  res.status(200).send("pong");
});

// Start server
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env["NODE_ENV"] || "development"}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM signal received: closing HTTP server");
  process.exit(0);
});

process.on("SIGINT", () => {
  console.log("SIGINT signal received: closing HTTP server");
  process.exit(0);
});
