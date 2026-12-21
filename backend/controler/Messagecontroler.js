const Messages = require("../models/Messagemodel");
const Users = require("../models/user");

// Get conversation list (all users I have chatted with, with last message)
const getConversations = async (req, res) => {
  try {
    const myId = req.user.id;

    const messages = await Messages.find({
      $or: [{ sender: myId }, { receiver: myId }],
    })
      .sort({ createdAt: -1 })
      .populate("sender", "firstname lastname profileimg username")
      .populate("receiver", "firstname lastname profileimg username");

    // Group by "the other user" and take the latest message from each group
    const map = new Map();
    for (const msg of messages) {
      const otherId =
        msg.sender._id.toString() === myId.toString()
          ? msg.receiver._id.toString()
          : msg.sender._id.toString();

      if (!map.has(otherId)) {
        map.set(otherId, {
          user:
            msg.sender._id.toString() === myId.toString()
              ? msg.receiver
              : msg.sender,
          lastMessage: msg.content,
          lastTime: msg.createdAt,
          unread: 0,
        });
      }
      // Count unread (messages sent to me and not read)
      if (
        msg.receiver._id.toString() === myId.toString() &&
        !msg.read
      ) {
        map.get(otherId).unread += 1;
      }
    }

    const conversations = Array.from(map.values()).sort(
      (a, b) => new Date(b.lastTime) - new Date(a.lastTime)
    );

    return res.status(200).json({ conversations });
  } catch (error) {
    console.error("Get conversations error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Get chat history with a specific user
const getMessages = async (req, res) => {
  try {
    const myId = req.user.id;
    const { userId } = req.params;

    const messages = await Messages.find({
      $or: [
        { sender: myId, receiver: userId },
        { sender: userId, receiver: myId },
      ],
    })
      .sort({ createdAt: 1 })
      .populate("sender", "firstname lastname profileimg")
      .populate("receiver", "firstname lastname profileimg");

    // Mark messages sent to me as read
    await Messages.updateMany(
      { sender: userId, receiver: myId, read: false },
      { $set: { read: true } }
    );

    return res.status(200).json({ messages });
  } catch (error) {
    console.error("Get messages error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// Search users (for starting a new chat)
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || !q.trim()) {
      return res.status(200).json({ users: [] });
    }

    const regex = new RegExp(q.trim(), "i");
    const users = await Users.find({
      _id: { $ne: req.user.id },
      $or: [
        { firstname: regex },
        { lastname: regex },
        { username: regex },
      ],
    })
      .select("firstname lastname username profileimg headline")
      .limit(20);

    return res.status(200).json({ users });
  } catch (error) {
    console.error("Search users error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getConversations, getMessages, searchUsers };