
const http = require("http");
const attachSocket = require("../socket");

// Create a dedicated HTTP server for the Vercel WebSocket endpoint.
const server = http.createServer();


attachSocket(server);


module.exports = server;
