import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import type { Card } from "@shared/types/card.ts";

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();
const PORT = process.env["PORT"] || 8080;

const card: Card = { suit: "hearts", value: 10 };

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Start server
app.listen(PORT, () => {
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
