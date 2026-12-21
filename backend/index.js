require("dotenv").config();

const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");

const dbconnect = require("./config/db");

const connectionroute = require("./routes/Coneectionroutes");
const userroute = require("./routes/userroutes");
const authroute = require("./routes/authroutes");
const postroutes = require("./routes/Postroutes");
const airoutes = require("./routes/AIroutes");
const jobroutes = require("./routes/Jobroutes");
const messageroute = require("./routes/Messageroutes");
const Messages = require("./models/Messagemodel");

const app = express();

const PORT = process.env.PORT || 5000;

const publicPath = path.join(__dirname, "public");
const indexPath = path.join(publicPath, "index.html");

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    return callback(null, origin);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
    "X-Requested-With",
    "Accept",
    "Origin",
  ],
  exposedHeaders: ["Set-Cookie"],
  optionsSuccessStatus: 204,
  maxAge: 86400,
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));

app.use(express.json({ limit: "10mb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  })
);

app.use(cookieParser());
app.use(express.static(publicPath));

let databaseConnection = null;

const connectDatabase = async () => {
  if (!databaseConnection) {
    databaseConnection = dbconnect().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }
  await databaseConnection;
};

app.get("/api/health", async (req, res) => {
  try {
    await connectDatabase();
    res.status(200).json({
      success: true,
      message: "Server and database connected successfully!",
    });
  } catch (error) {
    console.error("Health check error:", error);
    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api", async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("Database connection error:", error);
    res.status(503).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use("/api/connections", connectionroute);
app.use("/api", userroute);
app.use("/api", authroute);
app.use("/api", postroutes);
app.use("/api", airoutes);
app.use("/api", jobroutes);
app.use("/api", messageroute);

app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
    path: req.originalUrl,
  });
});

app.get(/.*/, (req, res, next) => {
  if (
    req.path.startsWith("/api/") ||
    req.path === "/api" ||
    req.path.startsWith("/socket.io/")
  ) {
    return next();
  }

  res.sendFile(indexPath, (error) => {
    if (error) {
      console.error("Frontend file error:", error.message);
      res.status(404).send(
        "Frontend build not found. Check backend/public/index.html"
      );
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
    path: req.originalUrl,
  });
});

app.use((error, req, res, next) => {
  console.error("Server error:", error);
  if (res.headersSent) {
    return next(error);
  }
  res.status(500).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : error.message,
  });
});

/* ------------------------------------------------------------------ */
/* HTTP Server + Socket.IO                                             */
/* ------------------------------------------------------------------ */

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      return callback(null, origin);
    },
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// Socket.IO authentication — reuse existing JWT cookie
io.use((socket, next) => {
  try {
    const cookieHeader = socket.handshake.headers.cookie;
    if (!cookieHeader) {
      return next(new Error("No cookie"));
    }

    const cookies = Object.fromEntries(
      cookieHeader.split("; ").map((c) => {
        const [k, ...v] = c.split("=");
        return [k, v.join("=")];
      })
    );

    const token = cookies.token;
    if (!token) {
      return next(new Error("No token"));
    }

    const decoded = jwt.verify(token, process.env.secretkey);
    socket.userId = decoded.id;
    next();
  } catch (error) {
    next(new Error("Authentication failed"));
  }
});

io.on("connection", (socket) => {
  const userId = socket.userId;

  // Join personal room for private messages
  socket.join(userId);

  console.log(`User ${userId} connected via socket`);

  // Send private message
  socket.on("private message", async ({ to, content }) => {
    try {
      if (!content || !content.trim() || !to) return;

      const message = await Messages.create({
        sender: userId,
        receiver: to,
        content: content.trim(),
      });

      const populated = await message.populate([
        { path: "sender", select: "firstname lastname profileimg" },
        { path: "receiver", select: "firstname lastname profileimg" },
      ]);

      // Send to recipient's room
      io.to(to).emit("private message", populated);

      // Also send back to sender (multi-device sync)
      socket.emit("private message", populated);
    } catch (error) {
      console.error("Send message error:", error);
    }
  });

  // Typing indicator
  socket.on("typing", ({ to, isTyping }) => {
    if (!to) return;
    io.to(to).emit("typing", { from: userId, isTyping });
  });

  socket.on("disconnect", () => {
    console.log(`User ${userId} disconnected`);
  });
});

/* ------------------------------------------------------------------ */
/* Start server                                                        */
/* ------------------------------------------------------------------ */

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;