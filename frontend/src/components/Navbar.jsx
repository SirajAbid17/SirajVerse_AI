import React, { useContext, useEffect, useRef, useState } from "react";
import { FiSearch, FiLogOut, FiUser, FiX, FiBookmark } from "react-icons/fi";
import { FaHome, FaUserFriends } from "react-icons/fa";
import { MdOutlineWork } from "react-icons/md";
import { AnimatePresence, motion } from "framer-motion";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { Userdatacontext } from "../Context/UserContext";
import { AuthUserContext } from "../Context/Authcontext";

const DEFAULT_AVATAR = "https://cdn-icons-png.flaticon.com/128/848/848043.png";

/* Advanced, high-level message icon (chat bubble with tail) */
const MessageIcon = ({ size = 20, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M20.5 11.5c0 4.142-3.806 7.5-8.5 7.5a9.36 9.36 0 0 1-2.6-.36L5 20.5l1.06-3.18C4.78 15.95 3.5 13.87 3.5 11.5 3.5 7.358 7.306 4 12 4s8.5 3.358 8.5 7.5Z"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle cx="8.5" cy="11.5" r="1.1" fill="currentColor" />
    <circle cx="12" cy="11.5" r="1.1" fill="currentColor" />
    <circle cx="15.5" cy="11.5" r="1.1" fill="currentColor" />
  </svg>
);

const NAV_ITEMS = [
  { label: "Home", path: "/", icon: FaHome },
  { label: "Network", path: "/network", icon: FaUserFriends },
  { label: "Jobs", path: "/jobs", icon: MdOutlineWork },
  { label: "Message", path: "/message", icon: MessageIcon },
  { label: "Saved", path: "/saved", icon: FiBookmark },
];

function Brand({ onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="SirajVerse home"
      className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
    >
      <span className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight leading-none">
        <span className="bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400 bg-clip-text text-transparent">
          Siraj
        </span>
        <span className="bg-gradient-to-r from-amber-400 to-red-500 bg-clip-text text-transparent">
          Verse
        </span>
      </span>
    </button>
  );
}

const SearchField = React.forwardRef(function SearchField(
  { value, onChange, onClear, autoFocus = false, className = "" },
  ref
) {
  return (
    <div
      className={`group flex items-center gap-2 rounded-full bg-gray-100/80 px-4 py-2.5 ring-1 ring-transparent transition-all duration-200 focus-within:bg-white focus-within:ring-blue-500/60 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12)] ${className}`}
    >
      <FiSearch className="text-gray-500 group-focus-within:text-blue-600 text-lg shrink-0" />
      <input
        ref={ref}
        type="text"
        autoFocus={autoFocus}
        value={value}
        onChange={onChange}
        placeholder="Search posts, people, or hashtags..."
        aria-label="Search"
        className="w-full bg-transparent text-sm outline-none placeholder:text-gray-400"
      />
      {value ? (
        <button
          onClick={onClear}
          aria-label="Clear search"
          className="rounded-full p-1 text-gray-500 hover:bg-gray-200 hover:text-gray-700 transition-colors"
        >
          <FiX size={14} />
        </button>
      ) : null}
    </div>
  );
});

export default function Navbar({ onSearch, onClearSearch, searchValue }) {
  const { userdata, setuserdata, savedIds } = useContext(Userdatacontext);
  const { serveruri } = useContext(AuthUserContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [showpopdata, setShowpopdata] = useState(false);
  const [searchQuery, setSearchQuery] = useState(searchValue || "");
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const searchRef = useRef(null);

  // Database se aayi saved list; save/remove par foran update hoti hai
  const savedCount = savedIds.length;

  const avatar = userdata?.user?.profileimg || DEFAULT_AVATAR;
  const username = userdata?.user?.username;

  const isActive = (path) =>
    path === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(path);

  // Parent search clear kare to input bhi clear ho
  useEffect(() => {
    if (searchValue !== undefined) setSearchQuery(searchValue);
  }, [searchValue]);

  // Scroll shadow
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close profile menu on outside click / Escape
  useEffect(() => {
    if (!showpopdata) return;
    const onDown = (e) => {
      if (!e.target.closest("[data-profile-zone]")) setShowpopdata(false);
    };
    const onKey = (e) => e.key === "Escape" && setShowpopdata(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [showpopdata]);

  // Close overlays on route change
  useEffect(() => {
    setShowpopdata(false);
    setMobileSearchOpen(false);
  }, [location.pathname]);

  // Ctrl/Cmd + K focuses search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (window.innerWidth < 768) setMobileSearchOpen(true);
        else searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const handleSearchChange = (e) => {
    const query = e.target.value;
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    onSearch?.(""); // feed ka filter bhi hat jaye
    onClearSearch?.();
  };

  const HandleSignout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await axios.get(`${serveruri}/api/logout`, { withCredentials: true });
      setuserdata(null);
      navigate("/login");
    } catch (error) {
      console.log(error);
    } finally {
      setSigningOut(false);
      setShowpopdata(false);
    }
  };

  const toggleMenu = () => setShowpopdata((v) => !v);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        scrolled
          ? "bg-white/80 backdrop-blur-xl border-gray-200/80 shadow-[0_4px_24px_-8px_rgba(15,23,42,0.18)]"
          : "bg-white border-gray-100"
      }`}
    >
      <div className="mx-auto flex h-14 md:h-16 max-w-7xl items-center justify-between gap-3 px-3 sm:px-6 lg:px-8">
        <Brand onClick={() => navigate("/")} />

        {/* Desktop search — narrower */}
        <div className="hidden md:block flex-1 max-w-sm">
          <SearchField
            ref={searchRef}
            value={searchQuery}
            onChange={handleSearchChange}
            onClear={handleClearSearch}
          />
        </div>

        {/* Mobile search button */}
        <button
          onClick={() => setMobileSearchOpen(true)}
          aria-label="Open search"
          className="md:hidden rounded-full p-2.5 text-gray-600 hover:bg-gray-100 active:scale-95 transition"
        >
          <FiSearch size={20} />
        </button>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            const showBadge = path === "/saved" && savedCount > 0;
            return (
              <button
                key={path}
                onClick={() => navigate(path)}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-col items-center rounded-xl px-4 py-1.5 text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  active ? "text-blue-600" : "text-gray-600 hover:text-blue-600"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="nav-active-pill"
                    className="absolute inset-0 rounded-xl bg-blue-50"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )}
                <span className="relative">
                  <Icon size={20} />
                  {showBadge && (
                    <span className="absolute -top-1 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {savedCount > 99 ? "99+" : savedCount}
                    </span>
                  )}
                </span>
                <span className="relative mt-0.5">{label}</span>
              </button>
            );
          })}

          {/* Profile */}
          <button
            data-profile-zone
            onClick={toggleMenu}
            aria-haspopup="menu"
            aria-expanded={showpopdata}
            className="flex flex-col items-center rounded-xl px-4 py-1.5 text-xs font-medium text-gray-600 transition hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <span className="rounded-full bg-gradient-to-tr from-blue-500 via-sky-400 to-red-400 p-[2px]">
              <img
                src={avatar}
                alt=""
                className="h-5 w-5 rounded-full border border-white object-cover"
              />
            </span>
            <span className="mt-0.5">Profile</span>
          </button>
        </nav>

        {/* Mobile search overlay */}
        <AnimatePresence>
          {mobileSearchOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="absolute inset-x-0 top-0 z-10 flex h-14 items-center gap-2 bg-white px-3 shadow-md md:hidden"
            >
              <SearchField
                autoFocus
                value={searchQuery}
                onChange={handleSearchChange}
                onClear={handleClearSearch}
                className="flex-1"
              />
              <button
                onClick={() => setMobileSearchOpen(false)}
                className="px-2 text-sm font-semibold text-blue-600"
              >
                Cancel
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile nav */}
      <nav aria-label="Primary mobile" className="md:hidden border-t border-gray-100">
        <ul className="grid grid-cols-6">
          {NAV_ITEMS.map(({ label, path, icon: Icon }) => {
            const active = isActive(path);
            const showBadge = path === "/saved" && savedCount > 0;
            return (
              <li key={path}>
                <button
                  onClick={() => navigate(path)}
                  aria-current={active ? "page" : undefined}
                  className={`relative flex w-full flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors active:scale-95 ${
                    active ? "text-blue-600" : "text-gray-600"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="mobile-active-bar"
                      className="absolute bottom-0 h-0.5 w-6 rounded-full bg-blue-600"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">
                    <Icon size={18} />
                    {showBadge && (
                      <span className="absolute -top-1 -right-2 min-w-[14px] h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-bold flex items-center justify-center">
                        {savedCount > 99 ? "99+" : savedCount}
                      </span>
                    )}
                  </span>
                  {label}
                </button>
              </li>
            );
          })}

          {/* Profile */}
          <li>
            <button
              data-profile-zone
              onClick={toggleMenu}
              aria-haspopup="menu"
              aria-expanded={showpopdata}
              className="flex w-full flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-gray-600 active:scale-95"
            >
              <span className="rounded-full bg-gradient-to-tr from-blue-500 via-sky-400 to-red-400 p-[2px]">
                <img
                  src={avatar}
                  alt=""
                  className="h-5 w-5 rounded-full border border-white object-cover"
                />
              </span>
              Profile
            </button>
          </li>
        </ul>
      </nav>

      {/* Profile dropdown */}
      <AnimatePresence>
        {showpopdata && (
          <motion.div
            data-profile-zone
            role="menu"
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            style={{ transformOrigin: "top right" }}
            className="absolute right-3 sm:right-6 lg:right-8 top-[calc(100%+8px)] w-64 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-slate-900/10"
          >
            <div className="flex items-center gap-3 bg-gradient-to-br from-blue-50 via-white to-red-50 px-4 py-4">
              <img
                src={avatar}
                alt=""
                className="h-11 w-11 rounded-full border-2 border-white object-cover shadow"
              />
              <div className="min-w-0">
                <p className="text-[11px] text-gray-500">Welcome back</p>
                <p className="truncate text-sm font-bold text-blue-600">
                  {username || "Guest"}
                </p>
              </div>
            </div>

            <div className="p-2">
              <button
                role="menuitem"
                onClick={() => {
                  navigate("/profile");
                  setShowpopdata(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
              >
                <FiUser size={16} />
                View Profile
              </button>

              <button
                role="menuitem"
                onClick={() => {
                  navigate("/network");
                  setShowpopdata(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
              >
                <FaUserFriends size={16} />
                My Network
              </button>

              <button
                role="menuitem"
                onClick={() => {
                  navigate("/message");
                  setShowpopdata(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
              >
                <MessageIcon size={16} />
                Messages
              </button>

              <button
                role="menuitem"
                onClick={() => {
                  navigate("/saved");
                  setShowpopdata(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-blue-50 hover:text-blue-600"
              >
                <FiBookmark size={16} />
                Saved Posts
                {savedCount > 0 && (
                  <span className="ml-auto min-w-[20px] h-5 px-1.5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {savedCount > 99 ? "99+" : savedCount}
                  </span>
                )}
              </button>

              <div className="my-2 h-px bg-gray-100" />

              <button
                role="menuitem"
                onClick={HandleSignout}
                disabled={signingOut}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-gray-700 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
              >
                <FiLogOut size={16} />
                {signingOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}