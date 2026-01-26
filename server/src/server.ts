import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { Server } from "socket.io";
import { createServer } from "http";

import { eventHandlers } from "@/socket/handlers/index.handler.ts";
import type { TGameState } from "@shared/types/game.ts";

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env["PORT"] || 8080;
const server = createServer(app);
const CORS_ORIGIN = process.env["CORS_ORIGIN"] || "http://localhost:3000";
export const io = new Server(server, {
  cors: {
    origin: CORS_ORIGIN.split(",").map((origin) => origin.trim()),
  },
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// In-memory storage for games
export const games = new Map<string, TGameState>();

// Socket.io connection
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  eventHandlers(socket);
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
