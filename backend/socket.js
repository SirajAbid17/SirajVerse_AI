
const jwt = require("jsonwebtoken");
const { Server } = require("socket.io");
const { createAdapter } = require("@socket.io/redis-adapter");
const { createClient } = require("redis");

const dbconnect = require("./config/db");
const Messages = require("./models/Messagemodel");

let databaseConnection = null;
let redisConnection = null;
let adapterConnection = null;

// Connect MongoDB only once.
const connectDatabase = async () => {
  if (!databaseConnection) {
    databaseConnection = dbconnect().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }

  await databaseConnection;
};

// Connect Redis for communication between Socket.IO instances.
const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    if (process.env.VERCEL) {
      throw new Error("REDIS_URL is required for production Socket.IO.");
    }

    return null;
  }

  if (!redisConnection) {
    const pubClient = createClient({
      url: process.env.REDIS_URL,
    });

    const subClient = pubClient.duplicate();

    pubClient.on("error", (error) => {
      console.error("Redis Publisher Error:", error.message);
    });

    subClient.on("error", (error) => {
      console.error("Redis Subscriber Error:", error.message);
    });

    redisConnection = Promise.all([
      pubClient.connect(),
      subClient.connect(),
    ])
      .then(() => ({
        pubClient,
        subClient,
      }))
      .catch((error) => {
        redisConnection = null;
        throw error;
      });
  }

  return redisConnection;
};

// Attach Redis adapter only once.
const setupRedisAdapter = async (io) => {
  const redisClients = await connectRedis();

  if (!redisClients) return;

  if (!adapterConnection) {
    adapterConnection = Promise.resolve().then(() => {
      io.adapter(
        createAdapter(
          redisClients.pubClient,
          redisClients.subClient
        )
      );
    }).catch((error) => {
      adapterConnection = null;
      throw error;
    });
  }

  await adapterConnection;
};

// Parse cookies without depending on cookie.parse().
const parseCookies = (cookieHeader = "") => {
  const cookies = {};

  cookieHeader.split(";").forEach((item) => {
    const separatorIndex = item.indexOf("=");

    if (separatorIndex === -1) return;

    const name = item.slice(0, separatorIndex).trim();
    const value = item.slice(separatorIndex + 1).trim();

    if (!name) return;

    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }
  });

  return cookies;
};

// Extract user ID from JWT.
const getUserId = (decodedToken) => {
  return (
    decodedToken?.userId ||
    decodedToken?._id ||
    decodedToken?.id ||
    null
  );
};

// Main Socket.IO setup.
const attachSocket = (httpServer) => {
  const socketPath = process.env.VERCEL
    ? "/api/socket-io/socket.io"
    : "/socket.io";

  const io = new Server(httpServer, {
    path: socketPath,

    cors: {
      origin: true,
      credentials: true,
      methods: ["GET", "POST"],
    },

    transports: ["websocket", "polling"],
    pingInterval: 25000,
    pingTimeout: 20000,
  });

  // Socket authentication middleware.
  io.use(async (socket, next) => {
    try {
      await connectDatabase();
      await setupRedisAdapter(io);

      const cookieHeader =
        socket.handshake.headers.cookie || "";

      const cookies = parseCookies(cookieHeader);
      const token = cookies.token;

      if (!token) {
        return next(new Error("Authentication required"));
      }

      if (!process.env.secretkey) {
        return next(new Error("JWT secret is not configured"));
      }

      const decodedToken = jwt.verify(
        token,
        process.env.secretkey
      );

      const userId = getUserId(decodedToken);

      if (!userId) {
        return next(new Error("Invalid authentication token"));
      }

      socket.userId = String(userId);

      next();
    } catch (error) {
      console.error(
        "Socket authentication error:",
        error.message
      );

      next(new Error("Socket authentication failed"));
    }
  });

  // Socket connection.
  io.on("connection", (socket) => {
    const userId = socket.userId;

    console.log("Socket connected:", userId);

    // Every user joins their personal room.
    socket.join(userId);

    
socket.on("private message", async (data) => {
  try {
    await connectDatabase();

    const receiverId = data?.receiverId;
    const messageText = data?.message || data?.content;

    if (
      !receiverId ||
      typeof messageText !== "string" ||
      !messageText.trim()
    ) {
      return socket.emit("message error", {
        message: "Receiver and message are required.",
      });
    }

    // Save using the actual MongoDB schema field: content
    const newMessage = await Messages.create({
      sender: userId,
      receiver: String(receiverId),
      content: messageText.trim(),
    });

    // Populate sender and receiver details.
    const populatedMessage = await Messages.findById(
      newMessage._id
    )
      .populate(
        "sender",
        "firstname lastname profileimg username"
      )
      .populate(
        "receiver",
        "firstname lastname profileimg username"
      );

    // Send to receiver.
    io.to(String(receiverId)).emit(
      "private message",
      populatedMessage
    );

    // Send confirmation to sender.
    socket.emit(
      "private message",
      populatedMessage
    );

  } catch (error) {
    console.error("Private message error:", error);

    socket.emit("message error", {
      message: "Message could not be sent.",
    });
  }
});


    // Typing indicator.
    socket.on("typing", (data) => {
      const receiverId = data?.receiverId;

      if (!receiverId) return;

      io.to(String(receiverId)).emit("typing", {
        senderId: userId,
        isTyping: Boolean(data?.isTyping),
      });
    });

    // Disconnect event.
    socket.on("disconnect", (reason) => {
      console.log(
        "Socket disconnected:",
        userId,
        reason
      );
    });
  });

  return io;
};

module.exports = attachSocket;
