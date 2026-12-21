
import React, { useContext, useEffect, useRef, useState } from "react";
import axios from "axios";
import { io } from "socket.io-client";
import {
  FiSearch,
  FiSend,
  FiArrowLeft,
  FiMessageSquare,
  FiX,
} from "react-icons/fi";

import { Userdatacontext } from "../Context/UserContext";
import { AuthUserContext } from "../Context/Authcontext";
import Navbar from "./Navbar";

/* -------------------------------------------------- */
/* Avatar Component                                   */
/* -------------------------------------------------- */

const Avatar = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(false);

  const initial = (alt || "?").trim().charAt(0).toUpperCase();

  useEffect(() => {
    setFailed(false);
  }, [src]);

  return (
    <div
      className={`rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 ${className}`}
    >
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-gray-600 font-semibold text-sm select-none">
          {initial}
        </span>
      )}
    </div>
  );
};

/* -------------------------------------------------- */
/* Helpers                                            */
/* -------------------------------------------------- */

const getUserId = (user) => {
  if (!user) return null;

  if (typeof user === "string") return user;

  return user._id || user.id || null;
};

const getMessageText = (msg) => {
  return msg?.message ?? msg?.content ?? "";
};

/* -------------------------------------------------- */
/* Message Component                                  */
/* -------------------------------------------------- */

export default function Message() {
  const { userdata } = useContext(Userdatacontext);
  const { serveruri } = useContext(AuthUserContext);

  const myId = getUserId(userdata?.user || userdata);

  /* ------------------------------------------------ */
  /* States                                           */
  /* ------------------------------------------------ */

  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);

  const [searching, setSearching] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});

  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);

  /* ------------------------------------------------ */
  /* Refs                                             */
  /* ------------------------------------------------ */

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const selectedUserRef = useRef(null);

  /* ------------------------------------------------ */
  /* Selected User Reference                          */
  /* ------------------------------------------------ */

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  /* ------------------------------------------------ */
  /* Fetch Conversations                              */
  /* ------------------------------------------------ */

  const fetchConversations = async () => {
    if (!serveruri) return;

    try {
      const res = await axios.get(`${serveruri}/api/conversations`, {
        withCredentials: true,
      });

      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error(
        "Fetch conversations error:",
        error.response?.data || error.message
      );
    } finally {
      setLoadingConvs(false);
    }
  };

  /* ------------------------------------------------ */
  /* Socket.IO Connection                             */
  /* ------------------------------------------------ */

  useEffect(() => {
    if (!myId || !serveruri) return;

  const isLocal =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const socketPath = isLocal
  ? "/socket.io"
  : "/api/socket-io/socket.io";

    const socket = io(serveruri, {
      path: socketPath,
      withCredentials: true,
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected successfully:", socket.id);
    });

    socket.on("connect_error", (error) => {
      console.error("Socket connection error:", error.message);
    });

    socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });

    /* Receive private message */

    socket.on("private message", (msg) => {
      if (!msg || !msg._id) return;

      const currentSelected = selectedUserRef.current;

      const senderId = getUserId(msg.sender);
      const receiverId = getUserId(msg.receiver);
      const selectedId = getUserId(currentSelected);

      const belongsToSelectedConversation =
        currentSelected &&
        (senderId === selectedId || receiverId === selectedId);

      if (belongsToSelectedConversation) {
        setMessages((prev) => {
          const alreadyExists = prev.some(
            (existingMessage) => existingMessage._id === msg._id
          );

          if (alreadyExists) return prev;

          return [...prev, msg];
        });
      }

      fetchConversations();
    });

    /* Typing indicator */

    socket.on("typing", ({ senderId, isTyping } = {}) => {
      if (!senderId) return;

      setTypingUsers((prev) => ({
        ...prev,
        [senderId]: Boolean(isTyping),
      }));
    });

    /* Message sending error */

    socket.on("message error", (error) => {
      console.error(
        "Message sending error:",
        error?.message || "Unknown error"
      );
    });

    /* Cleanup */

    return () => {
      socket.removeAllListeners();
      socket.disconnect();

      if (socketRef.current === socket) {
        socketRef.current = null;
      }
    };
  }, [myId, serveruri]);

  /* ------------------------------------------------ */
  /* Initial Conversations                            */
  /* ------------------------------------------------ */

  useEffect(() => {
    if (myId && serveruri) {
      fetchConversations();
    }
  }, [myId, serveruri]);

  /* ------------------------------------------------ */
  /* Auto Scroll                                      */
  /* ------------------------------------------------ */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  /* ------------------------------------------------ */
  /* Select User                                      */
  /* ------------------------------------------------ */

  const selectUser = async (user) => {
    const userId = getUserId(user);

    if (!userId || !serveruri) return;

    setSelectedUser(user);
    selectedUserRef.current = user;

    setSearchQuery("");
    setSearchResults([]);
    setMessages([]);

    setLoadingMsgs(true);

    try {
      const res = await axios.get(
        `${serveruri}/api/messages/${userId}`,
        {
          withCredentials: true,
        }
      );

      setMessages(res.data.messages || []);
    } catch (error) {
      console.error(
        "Fetch messages error:",
        error.response?.data || error.message
      );

      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }

    fetchConversations();
  };

  /* ------------------------------------------------ */
  /* Send Message                                     */
  /* ------------------------------------------------ */

  const sendMessage = () => {
    const text = input.trim();
    const receiverId = getUserId(selectedUser);

    if (!text || !receiverId) {
      console.error("Message or receiver is missing.");
      return;
    }

    if (!socketRef.current?.connected) {
      console.error("Socket is not connected.");
      return;
    }

    socketRef.current.emit("private message", {
      receiverId,
      message: text,
    });

    setInput("");

    socketRef.current.emit("typing", {
      receiverId,
      isTyping: false,
    });
  };

  /* ------------------------------------------------ */
  /* Input Change / Typing                            */
  /* ------------------------------------------------ */

  const handleInputChange = (e) => {
    const value = e.target.value;

    setInput(value);

    const receiverId = getUserId(selectedUser);

    if (receiverId && socketRef.current?.connected) {
      socketRef.current.emit("typing", {
        receiverId,
        isTyping: value.length > 0,
      });
    }
  };

  /* ------------------------------------------------ */
  /* Search Users                                     */
  /* ------------------------------------------------ */

  const handleSearch = async (e) => {
    const q = e.target.value;

    setSearchQuery(q);

    if (!q.trim()) {
      setSearchResults([]);
      setSearching(false);
      return;
    }

    if (!serveruri) return;

    setSearching(true);

    try {
      const res = await axios.get(
        `${serveruri}/api/users/search?q=${encodeURIComponent(q.trim())}`,
        {
          withCredentials: true,
        }
      );

      setSearchResults(res.data.users || []);
    } catch (error) {
      console.error(
        "Search error:",
        error.response?.data || error.message
      );

      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  /* ------------------------------------------------ */
  /* Login Check                                      */
  /* ------------------------------------------------ */

  if (!myId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        <div className="flex items-center justify-center pt-40 px-4">
          <p className="text-gray-500 text-center">
            Please log in to use messages.
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------ */
  /* Main UI                                          */
  /* ------------------------------------------------ */

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Main Container */}

      <div className="pt-[120px] md:pt-[80px] px-0 sm:px-4 md:px-6 pb-0 sm:pb-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white sm:rounded-2xl sm:border border-gray-200 shadow-sm overflow-hidden">

            {/* Reduced Chat Height */}

            <div className="flex h-[calc(100dvh-145px)] md:h-[calc(100vh-170px)] md:min-h-[450px]">

              {/* Left Sidebar */}

              <div
                className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex flex-col ${
                  selectedUser ? "hidden md:flex" : "flex"
                }`}
              >
                <div className="sticky top-0 z-10 p-3 border-b border-gray-100 bg-white">
                  <div className="relative">
                    <FiSearch
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={16}
                    />

                    <input
                      type="text"
                      value={searchQuery}
                      onChange={handleSearch}
                      placeholder="Search users..."
                      className="w-full pl-9 pr-9 py-2.5 text-sm bg-gray-100 rounded-full outline-none focus:ring-2 focus:ring-blue-200"
                    />

                    {searchQuery && (
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setSearchResults([]);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                        aria-label="Clear search"
                      >
                        <FiX size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                  {searchQuery.trim() ? (
                    <div className="p-2">
                      {searching ? (
                        <p className="text-xs text-gray-400 text-center py-4">
                          Searching...
                        </p>
                      ) : searchResults.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-4">
                          No users found
                        </p>
                      ) : (
                        searchResults.map((u) => (
                          <button
                            key={u._id}
                            onClick={() => selectUser(u)}
                            className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 active:bg-gray-100 transition text-left"
                          >
                            <Avatar
                              src={u.profileimg}
                              alt={`${u.firstname} ${u.lastname}`}
                              className="w-10 h-10 sm:w-11 sm:h-11"
                            />

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-gray-900 truncate">
                                {u.firstname} {u.lastname}
                              </p>

                              <p className="text-xs text-gray-500 truncate">
                                @{u.username}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  ) : loadingConvs ? (
                    <div className="p-4 space-y-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="flex gap-3 animate-pulse">
                          <div className="w-10 h-10 rounded-full bg-gray-200" />

                          <div className="flex-1 space-y-1.5">
                            <div className="h-3 w-2/3 bg-gray-200 rounded" />
                            <div className="h-2.5 w-1/2 bg-gray-100 rounded" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : conversations.length === 0 ? (
                    <div className="text-center py-12 px-4">
                      <FiMessageSquare
                        className="mx-auto text-gray-300 mb-3"
                        size={36}
                      />

                      <p className="text-sm text-gray-500">
                        No conversations yet
                      </p>

                      <p className="text-xs text-gray-400 mt-1">
                        Search for a user to start chatting
                      </p>
                    </div>
                  ) : (
                    conversations.map((conv) => (
                      <button
                        key={conv.user._id}
                        onClick={() => selectUser(conv.user)}
                        className={`w-full flex items-center gap-3 p-3 hover:bg-gray-50 active:bg-gray-100 transition text-left border-b border-gray-50 ${
                          selectedUser?._id === conv.user._id
                            ? "bg-blue-50"
                            : ""
                        }`}
                      >
                        <Avatar
                          src={conv.user.profileimg}
                          alt={`${conv.user.firstname} ${conv.user.lastname}`}
                          className="w-10 h-10 sm:w-11 sm:h-11"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-medium text-gray-900 truncate">
                              {conv.user.firstname} {conv.user.lastname}
                            </p>

                            {conv.unread > 0 && (
                              <span className="ml-2 min-w-[20px] h-5 px-1.5 rounded-full bg-blue-600 text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0">
                                {conv.unread}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-gray-500 truncate mt-0.5">
                            {conv.lastMessage}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>

              {/* Chat Window */}

              <div
                className={`flex-1 flex flex-col min-w-0 ${
                  selectedUser ? "flex" : "hidden md:flex"
                }`}
              >
                {selectedUser ? (
                  <>
                    {/* Chat Header */}

                    <div className="flex items-center gap-3 p-3 border-b border-gray-200 bg-white flex-shrink-0">
                      <button
                        onClick={() => {
                          setSelectedUser(null);
                          selectedUserRef.current = null;
                          setMessages([]);
                        }}
                        className="md:hidden p-2 -ml-1 rounded-full hover:bg-gray-100 active:bg-gray-200"
                        aria-label="Back to conversations"
                      >
                        <FiArrowLeft size={20} />
                      </button>

                      <Avatar
                        src={selectedUser.profileimg}
                        alt={`${selectedUser.firstname} ${selectedUser.lastname}`}
                        className="w-9 h-9 sm:w-10 sm:h-10"
                      />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base font-semibold text-gray-900 truncate">
                          {selectedUser.firstname} {selectedUser.lastname}
                        </p>

                        <p className="text-xs text-gray-500 truncate">
                          {typingUsers[getUserId(selectedUser)]
                            ? "typing..."
                            : `@${selectedUser.username}`}
                        </p>
                      </div>
                    </div>

                    {/* Messages */}

                    <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gray-50">
                      {loadingMsgs ? (
                        <div className="flex justify-center py-10">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                        </div>
                      ) : messages.length === 0 ? (
                        <p className="text-center text-xs text-gray-400 py-10">
                          No messages yet. Say hello!
                        </p>
                      ) : (
                        messages.map((msg) => {
                          const senderId = getUserId(msg.sender);
                          const isMine = senderId === myId;

                          return (
                            <div
                              key={msg._id}
                              className={`flex ${
                                isMine ? "justify-end" : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[85%] sm:max-w-[75%] px-3.5 py-2 rounded-2xl text-sm ${
                                  isMine
                                    ? "bg-blue-600 text-white rounded-br-md"
                                    : "bg-white text-gray-800 border border-gray-200 rounded-bl-md"
                                }`}
                              >
                                <p className="break-words whitespace-pre-wrap">
                                  {getMessageText(msg)}
                                </p>

                                <p
                                  className={`text-[10px] mt-1 ${
                                    isMine
                                      ? "text-blue-200"
                                      : "text-gray-400"
                                  }`}
                                >
                                  {new Date(msg.createdAt).toLocaleTimeString(
                                    [],
                                    {
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    }
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}

                      <div ref={messagesEndRef} />
                    </div>

                    {/* Message Input */}

                    <div className="p-2 sm:p-3 border-t border-gray-200 bg-white flex-shrink-0 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={input}
                          onChange={handleInputChange}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                              e.preventDefault();
                              sendMessage();
                            }
                          }}
                          placeholder="Type a message..."
                          className="flex-1 min-w-0 px-4 py-2.5 text-sm bg-gray-100 rounded-full outline-none focus:ring-2 focus:ring-blue-200"
                        />

                        <button
                          onClick={sendMessage}
                          disabled={!input.trim()}
                          className="p-2.5 sm:p-3 rounded-full bg-blue-600 text-white disabled:bg-gray-300 hover:bg-blue-700 active:scale-95 transition flex-shrink-0"
                          aria-label="Send message"
                        >
                          <FiSend size={16} />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center px-4">
                    <div className="text-center">
                      <FiMessageSquare
                        className="mx-auto text-gray-300 mb-3"
                        size={40}
                      />

                      <p className="text-sm text-gray-500">
                        Select a conversation or search for a user
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
