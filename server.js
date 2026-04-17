const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// 🎯 rooms en memoria
const rooms = {
  "fms-1": {
    name: "FMS - Final 1",
    youtube: "https://www.youtube.com/watch?v=l2jmPo7-8tM",
    messages: [],
    users: [],
  },
};

// 🧠 conexión
io.on("connection", (socket) => {
  console.log("🟢 usuario conectado:", socket.id);

  // JOIN ROOM
  socket.on("joinRoom", ({ roomId, user }) => {
    socket.join(roomId);

    if (!rooms[roomId]) {
      rooms[roomId] = {
        name: roomId,
        youtube: "",
        messages: [],
        users: [],
      };
    }

    rooms[roomId].users.push(user);

    io.to(roomId).emit("roomData", rooms[roomId]);

    console.log(`👤 ${user} entró a ${roomId}`);
  });

  // CHAT MESSAGE
  socket.on("message", ({ roomId, user, text }) => {
    const msg = {
      user,
      text,
      time: Date.now(),
    };

    rooms[roomId].messages.push(msg);

    io.to(roomId).emit("message", msg);
  });

  // DISCONNECT
  socket.on("disconnect", () => {
    console.log("🔴 usuario desconectado:", socket.id);
  });
});

server.listen(3000, () => {
  console.log("🚀 servidor en http://localhost:3000");
});