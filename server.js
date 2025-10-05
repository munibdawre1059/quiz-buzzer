import express from "express";
import http from "http";
import { Server } from "socket.io";

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

let buzzes = [];

io.on("connection", (socket) => {
  console.log("a user connected");

  // Team pressed buzzer
  socket.on("buzz", (teamName) => {
    const time = new Date();
    // Only record if not already buzzed
    if (!buzzes.some(b => b.team === teamName)) {
      buzzes.push({ team: teamName, time });
      buzzes.sort((a, b) => a.time - b.time);
      io.emit("updateBuzzes", buzzes);
    }
  });

  // Reset leaderboard
  socket.on("reset", () => {
    buzzes = [];
    io.emit("updateBuzzes", buzzes);
  });

  socket.on("disconnect", () => {
    console.log("user disconnected");
  });
});

const PORT = 3000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
