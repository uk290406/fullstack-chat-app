import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import http from "http";
import express from "express";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// export function getReceiverSocketId(userId){
//     return userSocketMap[userId]
// }

const userSocketMap = new Map();

io.use((socket, next) => {
  const cookies = socket.handshake.headers.cookie ?? "";
  const tokenCookie = cookies
    .split(";")
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith("jwt="));
  const token = tokenCookie?.slice("jwt=".length);

  if (!token) {
    console.warn("[socket] rejected connection: missing JWT cookie");
    next(new Error("Unauthorized"));
    return;
  }

  try {
    const decoded = jwt.verify(decodeURIComponent(token), process.env.JWT_SECRET);
    socket.data.userId = String(decoded.userId);
    next();
  } catch (error) {
    console.warn("[socket] rejected connection:", error.message);
    next(new Error("Unauthorized"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.data.userId;
  userSocketMap.set(userId, socket.id);
  console.log(`[socket] user ${userId} connected (${socket.id})`);
  io.emit("getOnlineUsers", [...userSocketMap.keys()]);

//   const userId = socket.handshake.query.userId

  socket.on("disconnect", () => {
    if (userSocketMap.get(userId) === socket.id) {
      userSocketMap.delete(userId);
    }
    console.log(`[socket] user ${userId} disconnected (${socket.id})`);
    io.emit("getOnlineUsers", [...userSocketMap.keys()]);
  });
});

const getReceiverSocketId = (userId) => userSocketMap.get(String(userId));

export { app, getReceiverSocketId, io, server };
