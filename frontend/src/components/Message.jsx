import React, { useContext, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const Avatar = ({ src, alt, className = "" }) => {
  const [failed, setFailed] = useState(false);
  const initial = (alt || "?").trim().charAt(0).toUpperCase();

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

export default function Message() {
  const { userdata } = useContext(Userdatacontext);
  const { serveruri } = useContext(AuthUserContext);
  const navigate = useNavigate();

  const myId = userdata?.user?._id || userdata?._id;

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

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const selectedUserRef = useRef(null);

  useEffect(() => {
    selectedUserRef.current = selectedUser;
  }, [selectedUser]);

  useEffect(() => {
    if (!myId) return;

    const socket = io(serveruri, {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => console.log("Socket connected"));

    socket.on("private message", (msg) => {
      const currentSelected = selectedUserRef.current;
      if (
        currentSelected &&
        (msg.sender._id === currentSelected._id ||
          msg.receiver._id === currentSelected._id)
      ) {
        setMessages((prev) => [...prev, msg]);
      }
      fetchConversations();
    });

    socket.on("typing", ({ from, isTyping }) => {
      setTypingUsers((prev) => ({ ...prev, [from]: isTyping }));
    });

    return () => socket.disconnect();
  }, [myId, serveruri]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await axios.get(`${serveruri}/api/conversations`, {
        withCredentials: true,
      });
      setConversations(res.data.conversations || []);
    } catch (error) {
      console.error("Fetch conversations error:", error);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    if (myId) fetchConversations();
  }, [myId]);

  const selectUser = async (user) => {
    setSelectedUser(user);
    setSearchQuery("");
    setSearchResults([]);
    setLoadingMsgs(true);

    try {
      const res = await axios.get(`${serveruri}/api/messages/${user._id}`, {
        withCredentials: true,
      });
      setMessages(res.data.messages || []);
    } catch (error) {
      console.error("Fetch messages error:", error);
      setMessages([]);
    } finally {
      setLoadingMsgs(false);
    }

    fetchConversations();
  };

  const sendMessage = () => {
    const text = input.trim();
    if (!text || !selectedUser || !socketRef.current) return;
    socketRef.current.emit("private message", {
      to: selectedUser._id,
      content: text,
    });
    setInput("");
    socketRef.current.emit("typing", {
      to: selectedUser._id,
      isTyping: false,
    });
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (selectedUser && socketRef.current) {
      socketRef.current.emit("typing", {
        to: selectedUser._id,
        isTyping: e.target.value.length > 0,
      });
    }
  };

  const handleSearch = async (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const res = await axios.get(
        `${serveruri}/api/users/search?q=${encodeURIComponent(q.trim())}`,
        { withCredentials: true }
      );
      setSearchResults(res.data.users || []);
    } catch (error) {
      console.error("Search error:", error);
    } finally {
      setSearching(false);
    }
  };

  if (!myId) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center pt-40 px-4">
          <p className="text-gray-500 text-center">Please log in to use messages.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/*
        Navbar height:
        - mobile: top bar h-14 (56px) + mobile nav row (~52px) ≈ 108px
        - desktop (md+): h-16 (64px)
        We use pt-[108px] on mobile and md:pt-[64px] on desktop
      */}
      <div className="pt-[108px] md:pt-[64px] px-0 sm:px-4 md:px-6 pb-0 sm:pb-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white sm:rounded-2xl sm:border border-gray-200 shadow-sm overflow-hidden">
            {/*
              Height: subtract navbar + (on mobile) bottom mobile nav is part of Navbar itself,
              so we just use dvh minus navbar height.
            */}
            <div className="flex h-[calc(100dvh-108px)] md:h-[calc(100vh-140px)] md:min-h-[500px]">
              {/* Left sidebar: search + conversations */}
              <div
                className={`w-full md:w-80 lg:w-96 border-r border-gray-200 flex flex-col ${
                  selectedUser ? "hidden md:flex" : "flex"
                }`}
              >
                {/* Search box — sticky at top, always visible */}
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

                {/* Results / conversations list */}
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
                      <p className="text-sm text-gray-500">No conversations yet</p>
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
                          selectedUser?._id === conv.user._id ? "bg-blue-50" : ""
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

              {/* Chat window */}
              <div
                className={`flex-1 flex flex-col min-w-0 ${
                  selectedUser ? "flex" : "hidden md:flex"
                }`}
              >
                {selectedUser ? (
                  <>
                    <div className="flex items-center gap-3 p-3 border-b border-gray-200 bg-white flex-shrink-0">
                      <button
                        onClick={() => setSelectedUser(null)}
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
                          {typingUsers[selectedUser._id]
                            ? "typing..."
                            : `@${selectedUser.username}`}
                        </p>
                      </div>
                    </div>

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
                          const isMine =
                            msg.sender._id === myId || msg.sender === myId;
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
                                  {msg.content}
                                </p>
                                <p
                                  className={`text-[10px] mt-1 ${
                                    isMine ? "text-blue-200" : "text-gray-400"
                                  }`}
                                >
                                  {new Date(msg.createdAt).toLocaleTimeString(
                                    [],
                                    { hour: "2-digit", minute: "2-digit" }
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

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