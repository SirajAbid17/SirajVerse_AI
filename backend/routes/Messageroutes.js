const express = require("express");
const isauthuser = require("../middleware/isauth");
const {
  getConversations,
  getMessages,
  searchUsers,
} = require("../controler/Messagecontroler");

const messageroute = express.Router();

messageroute.get("/conversations", isauthuser, getConversations);
messageroute.get("/messages/:userId", isauthuser, getMessages);
messageroute.get("/users/search", isauthuser, searchUsers);

module.exports = messageroute;