
const http = require("http");
const attachSocket = require("../socket");


const server = http.createServer();


attachSocket(server);


module.exports = server;
