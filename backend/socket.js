const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");
const { createClient } = require("redis");

const dbconnect = require("./config/db");
const Messages = require("./models/Messagemodel");
require("./models/user"); // populate ke liye "Users" model register karta hai

let databaseConnection = null;

// MongoDB sirf ek baar connect karein
const connectDatabase = async () => {
  if (!databaseConnection) {
    databaseConnection = dbconnect().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }
  await databaseConnection;
};

// Redis optional hai; REDIS_URL ho to adapter lagta hai
const setupRedisAdapter = async (io) => {
  if (!process.env.REDIS_URL) {
    console.warn("REDIS_URL missing, running without Redis");
    return;
  }

  const pubClient = createClient({ url: process.env.REDIS_URL });
  const subClient = pubClient.duplicate();

  pubClient.on("error", (e) => console.error("Redis Pub Error:", e.message));
  subClient.on("error", (e) => console.error("Redis Sub Error:", e.message));

  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));
};

const parseCookies = (cookieHeader = "") => {
  const cookies = {};

  cookieHeader.split(";").forEach((item) => {
    const index = item.indexOf("=");
    if (index === -1) return;

    const name = item.slice(0, index).trim();
    const value = item.slice(index + 1).trim();
    if (!name) return;

    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }
  });

  return cookies;
};

const attachSocket = (httpServer) => {
  const io = new Server(httpServer, {
    path: process.env.VERCEL ? "/api/socket-io/socket.io" : "/socket.io",
    cors: {
      origin: true,
      credentials: true,
      methods: ["GET", "POST"],
    },
    transports: ["websocket", "polling"],
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // Adapter sirf ek baar, server start hote hi
  const adapterReady = setupRedisAdapter(io).catch((error) => {
    console.error("Redis adapter error:", error.message);
  });

  // Authentication
  io.use(async (socket, next) => {
    try {
      await connectDatabase();
      await adapterReady;

      const { token } = parseCookies(socket.handshake.headers.cookie);
      if (!token) return next(new Error("Authentication required"));

      const decoded = jwt.verify(token, process.env.secretkey);
      const userId = decoded?.userId || decoded?._id || decoded?.id;
      if (!userId) return next(new Error("Invalid authentication token"));

      socket.userId = String(userId);
      next();
    } catch (error) {
      console.error("Socket authentication error:", error.message);
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    console.log("Socket connected:", userId);
    socket.join(userId);

    socket.on("private message", async (data) => {
      try {
        await connectDatabase();

        const receiverId = String(data?.receiverId || "");
        const text = data?.message || data?.content;

        if (
          !mongoose.isValidObjectId(receiverId) ||
          typeof text !== "string" ||
          !text.trim()
        ) {
          return socket.emit("message error", {
            message: "Receiver and message are required.",
          });
        }

        const newMessage = await Messages.create({
          sender: userId,
          receiver: receiverId,
          content: text.trim(),
        });

        await newMessage.populate([
          { path: "sender", select: "firstname lastname profileimg username" },
          { path: "receiver", select: "firstname lastname profileimg username" },
        ]);

        // Receiver aur sender ke tamam tabs ko bhejein
        io.to([receiverId, userId]).emit("private message", newMessage);
      } catch (error) {
        console.error("Private message error:", error);
        socket.emit("message error", { message: "Message could not be sent." });
      }
    });

    socket.on("typing", (data) => {
      if (!data?.receiverId) return;

      io.to(String(data.receiverId)).emit("typing", {
        senderId: userId,
        isTyping: Boolean(data.isTyping),
      });
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", userId, reason);
    });
  });

  return io;
};

module.exports = attachSocket;