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

    socket.data.user = { username, code };

    socket.join(code);

    socket.to(code).emit("user:joined", { username });
    console.log(`${username} joined room: ${code}`);

    callback({ status: "ok" });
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
