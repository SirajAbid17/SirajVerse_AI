
const http = require("http");
const attachSocket = require("../socket");

// Create a dedicated HTTP server for the Vercel WebSocket endpoint.
const server = http.createServer();

// Attach the Socket.IO configuration and event handlers
// from backend/socket.js.
attachSocket(server);

// Do NOT call server.listen() here.
// Vercel manages the server lifecycle.
module.exports = server;
