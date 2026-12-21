import React, {
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  memo,
} from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import {
  FiThumbsUp,
  FiShare2,
  FiChevronLeft,
  FiChevronRight,
  FiBookmark,
  FiSend,
  FiImage,
  FiVideo,
  FiTrendingUp,
  FiClock,
  FiX,
  FiFileText,
  FiMessageCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { FaTimes } from "react-icons/fa";
import { Userdatacontext } from "../Context/UserContext";
import { AuthUserContext } from "../Context/Authcontext";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const POSTS_PER_PAGE = 15;
const COMMENT_LIMIT = 500;

const getTimeAgo = (dateString) => {
  const seconds = Math.floor((Date.now() - new Date(dateString)) / 1000);
  if (Number.isNaN(seconds)) return "";
  if (seconds < 10) return "just now";

  const units = [
    [31536000, "year"],
    [2592000, "month"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  for (const [secs, label] of units) {
    const n = Math.floor(seconds / secs);
    if (n >= 1) return `${n} ${label}${n === 1 ? "" : "s"} ago`;
  }
  return `${seconds} seconds ago`;
};

const fullDate = (d) =>
  new Date(d).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Highlights search query inside plain text */
const highlight = (text, query) => {
  if (!query?.trim()) return text;
  const parts = text.split(new RegExp(`(${escapeRegExp(query.trim())})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === query.trim().toLowerCase() ? (
      <mark key={i} className="bg-yellow-200 text-inherit rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

/** Turns urls + #hashtags into clickable elements and highlights search */
const renderRich = (text, query, onTag) => {
  if (!text) return null;
  const tokens = text.split(/(https?:\/\/[^\s]+|#[\p{L}\d_]+)/gu);
  return tokens.map((tok, i) => {
    if (/^https?:\/\//.test(tok)) {
      return (
        <a
          key={i}
          href={tok}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 hover:underline break-all"
          onClick={(e) => e.stopPropagation()}
        >
          {tok}
        </a>
      );
    }
    if (/^#[\p{L}\d_]+$/u.test(tok)) {
      return (
        <button
          key={i}
          type="button"
          onClick={() => onTag?.(tok)}
          className="text-blue-600 font-medium hover:underline"
        >
          {tok}
        </button>
      );
    }
    return <React.Fragment key={i}>{highlight(tok, query)}</React.Fragment>;
  });
};

const buildPageList = (current, total) => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current, current - 1, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1] > 1) out.push("…" + p);
    out.push(p);
  });
  return out;
};

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

const Avatar = ({ src, alt, className = "", onClick }) => {
  const [failed, setFailed] = useState(false);

  const name = alt || "";
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  const showImage = src && !failed;

  return (
    <div
      onClick={onClick}
      className={`rounded-full object-cover border border-gray-200 bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-gray-600 font-semibold text-sm md:text-base select-none">
          {initial}
        </span>
      )}
    </div>
  );
};

const PostSkeleton = () => (
  <div className="border border-gray-200 rounded-xl p-5 bg-white animate-pulse">
    <div className="flex gap-3 mb-4">
      <div className="w-11 h-11 rounded-full bg-gray-200" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-1/3 bg-gray-200 rounded" />
        <div className="h-3 w-1/2 bg-gray-100 rounded" />
      </div>
    </div>
    <div className="space-y-2 mb-4">
      <div className="h-3 bg-gray-200 rounded" />
      <div className="h-3 bg-gray-200 rounded w-5/6" />
      <div className="h-3 bg-gray-100 rounded w-2/3" />
    </div>
    <div className="h-8 bg-gray-100 rounded" />
  </div>
);

const ActionButton = ({ onClick, active, icon, label, activeClass = "text-blue-600" }) => (
  <button
    type="button"
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium transition-all active:scale-95 hover:bg-gray-100 ${
      active ? activeClass : "text-gray-500 hover:text-gray-800"
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

/* ------------------------------------------------------------------ */
/* Single post card                                                    */
/* ------------------------------------------------------------------ */

const PostCard = memo(function PostCard({
  post,
  myId,
  saved,
  query,
  onLike,
  onComment,
  onDeleteComment,
  onShare,
  onSave,
  onOpenProfile,
  onOpenMedia,
  onTag,
}) {
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [sending, setSending] = useState(false);
  const [burst, setBurst] = useState(false);
  const burstTimer = useRef(null);

  const author = post.author || {};
  const authorName = `${author.firstname || ""} ${author.lastname || ""}`.trim() || "Unknown user";
  const likes = post.likes || [];
  const comments = post.comments || [];
  const isLiked = !!myId && likes.includes(myId);
  const isLong = !!post.description && post.description.split(/\s+/).length > 30;
  const visibleComments = showAllComments ? comments : comments.slice(0, 3);

  useEffect(() => () => clearTimeout(burstTimer.current), []);

  const handleDoubleTapLike = () => {
    if (!isLiked) onLike(post._id);
    setBurst(true);
    clearTimeout(burstTimer.current);
    burstTimer.current = setTimeout(() => setBurst(false), 700);
  };

  const submitComment = async () => {
    const text = commentText.trim();
    if (!text || sending) return;
    setSending(true);
    const ok = await onComment(post._id, text);
    if (ok) setCommentText("");
    setSending(false);
  };

  return (
    <article className="border border-gray-200 rounded-xl p-4 md:p-5 shadow-sm bg-white hover:shadow-md transition-shadow">
      {/* Header */}
      <header className="flex items-start gap-3 mb-4">
        <Avatar
          src={author.profileimg}
          alt={authorName}
          className="w-11 h-11 md:w-12 md:h-12 flex-shrink-0"
          onClick={() => onOpenProfile(author._id)}
        />

        <div className="flex-1 min-w-0">
          <h3
            className="font-semibold text-gray-900 truncate text-sm md:text-base cursor-pointer hover:underline"
            onClick={() => onOpenProfile(author._id)}
          >
            {highlight(authorName, query)}
          </h3>
          {author.headline && (
            <p className="text-xs md:text-sm text-gray-500 truncate">
              {highlight(author.headline, query)}
            </p>
          )}
          <p
            className="text-xs text-gray-400 mt-0.5 flex items-center gap-1.5"
            title={post.createdAt ? fullDate(post.createdAt) : ""}
          >
            {post.createdAt && <span>{getTimeAgo(post.createdAt)}</span>}
            {author.location && (
              <>
                <span>•</span>
                <span className="truncate">{author.location}</span>
              </>
            )}
          </p>
        </div>
      </header>

      {/* Content */}
      {post.headline && (
        <h4 className="text-base md:text-lg font-semibold text-gray-900 mb-2">
          {renderRich(post.headline, query, onTag)}
        </h4>
      )}

      {post.description && (
        <div className="mb-4">
          <p
            className={`whitespace-pre-line break-words text-gray-700 text-sm md:text-base leading-relaxed ${
              expanded ? "" : "line-clamp-3"
            }`}
          >
            {renderRich(post.description, query, onTag)}
          </p>
          {isLong && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-blue-600 hover:text-blue-800 text-xs md:text-sm mt-1 font-medium hover:underline"
            >
              {expanded ? "Show less" : "…Show more"}
            </button>
          )}
        </div>
      )}

      {/* Media */}
      {post.media && (
        <div className="relative mb-4 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
          {post.mediaType === "image" ? (
            <img
              src={post.media}
              alt="Post content"
              loading="lazy"
              onClick={() => onOpenMedia(post.media)}
              onDoubleClick={handleDoubleTapLike}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="max-h-[320px] md:max-h-[520px] w-full object-contain cursor-zoom-in select-none"
            />
          ) : post.mediaType === "video" ? (
            <video
              controls
              preload="metadata"
              onDoubleClick={handleDoubleTapLike}
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="max-h-[320px] md:max-h-[520px] w-full"
            >
              <source src={post.media} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : null}

          {burst && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <FiThumbsUp className="text-blue-500 drop-shadow-lg animate-ping" size={72} />
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      {(likes.length > 0 || comments.length > 0) && (
        <div className="flex items-center justify-between text-xs text-gray-500 pb-2">
          <span className="flex items-center gap-1">
            {likes.length > 0 && (
              <>
                <span className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-blue-500 text-white">
                  <FiThumbsUp size={9} />
                </span>
                {likes.length}
              </>
            )}
          </span>
          {comments.length > 0 && (
            <button
              type="button"
              onClick={() => setShowComments((v) => !v)}
              className="hover:underline"
            >
              {comments.length} comment{comments.length === 1 ? "" : "s"}
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-100">
        <div className="flex gap-1">
          <ActionButton
            onClick={() => onLike(post._id)}
            active={isLiked}
            icon={<FiThumbsUp size={17} className={isLiked ? "fill-current" : ""} />}
            label={isLiked ? "Liked" : "Like"}
          />
          <ActionButton
            onClick={() => setShowComments((v) => !v)}
            active={showComments}
            icon={<FiMessageCircle size={17} />}
            label="Comment"
          />
        </div>
        <div className="flex gap-1">
          <ActionButton
            onClick={() => onSave(post._id)}
            active={saved}
            icon={<FiBookmark size={17} className={saved ? "fill-current" : ""} />}
            label={saved ? "Saved" : "Save"}
            activeClass="text-amber-600"
          />
          <ActionButton
            onClick={() => onShare(post._id)}
            icon={<FiShare2 size={17} />}
            label="Share"
          />
        </div>
      </div>

      {/* Comments */}
      {showComments && (
        <div className="mt-3 pt-4 border-t border-gray-100">
          <div className="flex gap-2 mb-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  value={commentText}
                  maxLength={COMMENT_LIMIT}
                  disabled={sending}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      submitComment();
                    }
                  }}
                  className="w-full pl-4 pr-12 py-2 text-xs md:text-sm border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-300 disabled:opacity-60"
                />
                <button
                  type="button"
                  aria-label="Send comment"
                  onClick={submitComment}
                  disabled={!commentText.trim() || sending}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black text-white disabled:bg-gray-300 transition-colors"
                >
                  <FiSend size={13} />
                </button>
              </div>
              {commentText.length > COMMENT_LIMIT * 0.8 && (
                <p className="text-[11px] text-gray-400 text-right mt-1">
                  {commentText.length}/{COMMENT_LIMIT}
                </p>
              )}
            </div>
          </div>

          {comments.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-2">
              No comments yet. Start the conversation!
            </p>
          ) : (
            <div className="space-y-3">
              {visibleComments.map((comment) => {
                const cu = comment.user || {};
                const canDelete = cu._id === myId || author._id === myId;
                const commenterName = `${cu.firstname || ""} ${cu.lastname || ""}`.trim() || "User";
                return (
                  <div key={comment._id} className="flex gap-2 group">
                    <Avatar
                      src={cu.profileimg}
                      alt={commenterName}
                      className="w-8 h-8 flex-shrink-0"
                      onClick={() => onOpenProfile(cu._id)}
                    />
                    <div className="flex-1 min-w-0 border border-gray-200 bg-gray-50 rounded-xl px-3 py-2 relative">
                      <div className="flex items-start justify-between gap-2">
                        <span
                          className="font-medium text-xs md:text-sm cursor-pointer hover:underline"
                          onClick={() => onOpenProfile(cu._id)}
                        >
                          {cu.firstname} {cu.lastname}
                        </span>
                        <span
                          className="text-[11px] text-gray-400 flex-shrink-0"
                          title={comment.createdAt ? fullDate(comment.createdAt) : ""}
                        >
                          {comment.createdAt && getTimeAgo(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-xs md:text-sm break-words whitespace-pre-wrap text-gray-700">
                        {renderRich(comment.content, "", onTag)}
                      </p>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteComment(post._id, comment._id)}
                          className="absolute -right-2 -top-2 opacity-0 group-hover:opacity-100 focus:opacity-100 bg-gray-200 rounded-full p-1 hover:bg-red-100 hover:text-red-500 transition-all"
                          title="Delete comment"
                        >
                          <FaTimes size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              {comments.length > 3 && (
                <button
                  type="button"
                  className="text-xs md:text-sm text-blue-600 hover:text-blue-800 font-medium"
                  onClick={() => setShowAllComments((v) => !v)}
                >
                  {showAllComments
                    ? "Show fewer comments"
                    : `View all ${comments.length} comments`}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
});

/* ------------------------------------------------------------------ */
/* Feed                                                                */
/* ------------------------------------------------------------------ */

export default function PostComponent({
  searchQuery = "",
  onClearSearch,
  onSearch, // optional: called when a #hashtag is clicked
}) {
  const { postdata, setpostdata, userdata, savedIds, toggleSave } = useContext(Userdatacontext);
  const { serveruri } = useContext(AuthUserContext);
  const navigate = useNavigate();

  const [sortBy, setSortBy] = useState("latest"); // latest | top
  const [mediaFilter, setMediaFilter] = useState("all"); // all | text | image | video
  const [lightbox, setLightbox] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const likingRef = useRef(new Set());
  const topRef = useRef(null);

  // Works with both shapes: userdata._id and userdata.user._id
  const me = userdata?.user || userdata;
  const myId = me?._id;

  const openProfile = useCallback(
    (userId) => {
      if (!userId) return;
      navigate(userId === myId ? "/profile" : `/profile/${userId}`);
    },
    [navigate, myId]
  );

  /* ---------- derived data ---------- */

  const posts = Array.isArray(postdata) ? postdata : null;

  const searched = useMemo(() => {
    if (!posts) return [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter((p) => {
      const name = `${p.author?.firstname || ""} ${p.author?.lastname || ""}`.toLowerCase();
      return (
        p.description?.toLowerCase().includes(q) ||
        p.headline?.toLowerCase().includes(q) ||
        p.author?.headline?.toLowerCase().includes(q) ||
        name.includes(q)
      );
    });
  }, [posts, searchQuery]);

  const counts = useMemo(() => {
    const c = { all: searched.length, text: 0, image: 0, video: 0 };
    searched.forEach((p) => {
      if (p.media && p.mediaType === "image") c.image++;
      else if (p.media && p.mediaType === "video") c.video++;
      else c.text++;
    });
    return c;
  }, [searched]);

  const filteredPosts = useMemo(() => {
    let list = searched;
    if (mediaFilter !== "all") {
      list = list.filter((p) => {
        const type = p.media ? p.mediaType : "text";
        return type === mediaFilter;
      });
    }
    const score = (p) => (p.likes?.length || 0) * 2 + (p.comments?.length || 0) * 3;
    return [...list].sort((a, b) =>
      sortBy === "top"
        ? score(b) - score(a) || new Date(b.createdAt) - new Date(a.createdAt)
        : new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [searched, mediaFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const currentPosts = filteredPosts.slice(
    (safePage - 1) * POSTS_PER_PAGE,
    safePage * POSTS_PER_PAGE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortBy, mediaFilter]);

  // Lightbox: close on Escape + lock scroll
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e) => e.key === "Escape" && setLightbox(null);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [lightbox]);

  /* ---------- state helpers ---------- */

  const updatePost = useCallback(
    (postId, patch) => {
      setpostdata((prev) =>
        Array.isArray(prev)
          ? prev.map((p) => (p._id === postId ? { ...p, ...patch } : p))
          : prev
      );
    },
    [setpostdata]
  );

  const goToPage = (n) => {
    if (n < 1 || n > totalPages) return;
    setCurrentPage(n);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* ---------- actions ---------- */

  const handleLike = useCallback(
    async (postId) => {
      if (!myId) {
        toast.info("Please log in to like posts");
        return;
      }
      if (likingRef.current.has(postId)) return;

      const post = (Array.isArray(postdata) ? postdata : []).find((p) => p._id === postId);
      if (!post) return;

      const prevLikes = post.likes || [];
      const wasLiked = prevLikes.includes(myId);
      const optimistic = wasLiked
        ? prevLikes.filter((id) => id !== myId)
        : [...prevLikes, myId];

      likingRef.current.add(postId);
      updatePost(postId, { likes: optimistic }); // instant UI

      try {
        const res = await axios.post(
          `${serveruri}/api/posts/${postId}/like`,
          {},
          { withCredentials: true }
        );
        const serverLikes = Array.isArray(res.data) ? res.data : res.data?.likes;
        if (Array.isArray(serverLikes)) updatePost(postId, { likes: serverLikes });
      } catch (error) {
        updatePost(postId, { likes: prevLikes }); // rollback
        toast.error(error.response?.data?.message || "Failed to like post");
      } finally {
        likingRef.current.delete(postId);
      }
    },
    [postdata, myId, serveruri, updatePost]
  );

  const handleComment = useCallback(
    async (postId, content) => {
      try {
        const res = await axios.post(
          `${serveruri}/api/posts/${postId}/comment`,
          { content },
          { withCredentials: true }
        );
        const newComments = Array.isArray(res.data) ? res.data : res.data?.comments;
        if (Array.isArray(newComments)) updatePost(postId, { comments: newComments });
        toast.success("Comment added");
        return true;
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to add comment");
        return false;
      }
    },
    [serveruri, updatePost]
  );

  const handleDeleteComment = useCallback(
    async (postId, commentId) => {
      if (!window.confirm("Delete this comment?")) return;
      try {
        await axios.delete(`${serveruri}/api/posts/${postId}/comment/${commentId}`, {
          withCredentials: true,
        });
        setpostdata((prev) =>
          Array.isArray(prev)
            ? prev.map((p) =>
                p._id === postId
                  ? { ...p, comments: (p.comments || []).filter((c) => c._id !== commentId) }
                  : p
              )
            : prev
        );
        toast.success("Comment deleted");
      } catch (error) {
        toast.error(error.response?.data?.message || "Failed to delete comment");
      }
    },
    [serveruri, setpostdata]
  );

  const handleShare = useCallback(async (postId, forceCopy = false) => {
    const url = `${window.location.origin}/post/${postId}`;
    try {
      if (!forceCopy && navigator.share) {
        await navigator.share({ title: "Check out this post", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast.success("Link copied to clipboard!");
    } catch (err) {
      if (err?.name === "AbortError") return; // user closed the share sheet
      toast.error("Failed to share link");
    }
  }, []);

  const handleSave = useCallback(
    async (postId) => {
      const result = await toggleSave(postId);
      if (!result) return;
      if (result.ok) toast.success(result.saved ? "Post saved" : "Removed from saved");
      else toast.error(result.message);
    },
    [toggleSave]
  );

  const handleTag = useCallback(
    (tag) => {
      if (typeof onSearch === "function") onSearch(tag);
    },
    [onSearch]
  );

  /* ---------- render ---------- */

  if (!posts) {
    return (
      <div className="mt-4 mb-8 space-y-5">
        <PostSkeleton />
        <PostSkeleton />
        <PostSkeleton />
      </div>
    );
  }

  const filters = [
    { id: "all", label: "All", icon: null },
    { id: "text", label: "Text", icon: <FiFileText size={13} /> },
    { id: "image", label: "Photos", icon: <FiImage size={13} /> },
    { id: "video", label: "Videos", icon: <FiVideo size={13} /> },
  ];

  return (
    <div className="mt-4 mb-8" ref={topRef}>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />

      {/* Toolbar: sort + filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
        <div className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setMediaFilter(f.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                mediaFilter === f.id
                  ? "bg-black text-white border-black"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {f.icon}
              {f.label}
              <span
                className={`text-[10px] ${
                  mediaFilter === f.id ? "text-gray-300" : "text-gray-400"
                }`}
              >
                {counts[f.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex bg-gray-100 rounded-full p-1 self-start sm:self-auto">
          {[
            { id: "latest", label: "Latest", icon: <FiClock size={13} /> },
            { id: "top", label: "Top", icon: <FiTrendingUp size={13} /> },
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSortBy(s.id)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                sortBy === s.id ? "bg-white shadow text-gray-900" : "text-gray-500"
              }`}
            >
              {s.icon}
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {searchQuery.trim() && currentPosts.length > 0 && (
        <div className="flex items-center justify-between mb-3 text-sm text-gray-500">
          <span>
            {filteredPosts.length} result{filteredPosts.length === 1 ? "" : "s"} for{" "}
            <strong className="text-gray-800">"{searchQuery}"</strong>
          </span>
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="flex items-center gap-1 text-blue-600 hover:underline"
            >
              <FiX size={14} /> Clear
            </button>
          )}
        </div>
      )}

      {/* Posts */}
      <div className="space-y-5">
        {currentPosts.length > 0 ? (
          <>
            {currentPosts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                myId={myId}
                saved={savedIds.includes(post._id)}
                query={searchQuery}
                onLike={handleLike}
                onComment={handleComment}
                onDeleteComment={handleDeleteComment}
                onShare={handleShare}
                onSave={handleSave}
                onOpenProfile={openProfile}
                onOpenMedia={setLightbox}
                onTag={handleTag}
              />
            ))}

            {/* Pagination */}
            {totalPages > 1 && (
              <nav aria-label="Pagination" className="flex flex-col items-center gap-2 mt-8">
                <div className="flex items-center gap-1 bg-white rounded-xl shadow-sm border border-gray-200 p-2">
                  <button
                    type="button"
                    onClick={() => goToPage(safePage - 1)}
                    disabled={safePage === 1}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm ${
                      safePage === 1
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <FiChevronLeft size={16} className="mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  {buildPageList(safePage, totalPages).map((p) =>
                    typeof p === "string" ? (
                      <span key={p} className="px-1 text-gray-400">
                        …
                      </span>
                    ) : (
                      <button
                        key={p}
                        type="button"
                        onClick={() => goToPage(p)}
                        aria-current={safePage === p ? "page" : undefined}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg text-sm transition-colors ${
                          safePage === p
                            ? "bg-black text-white"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                      >
                        {p}
                      </button>
                    )
                  )}

                  <button
                    type="button"
                    onClick={() => goToPage(safePage + 1)}
                    disabled={safePage === totalPages}
                    className={`flex items-center px-3 py-2 rounded-lg text-sm ${
                      safePage === totalPages
                        ? "text-gray-300 cursor-not-allowed"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span className="hidden sm:inline">Next</span>
                    <FiChevronRight size={16} className="ml-1" />
                  </button>
                </div>
                <p className="text-xs text-gray-400">
                  Page {safePage} of {totalPages} • {filteredPosts.length} posts
                </p>
              </nav>
            )}
          </>
        ) : (
          <div className="text-center py-14 px-4 bg-white border border-dashed border-gray-300 rounded-xl">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-gray-100">
                <FiAlertCircle className="text-gray-400" size={28} />
              </div>
              {searchQuery.trim() || mediaFilter !== "all" ? (
                <>
                  <h3 className="text-base md:text-lg font-medium text-gray-700 mb-2">
                    No matching posts found
                  </h3>
                  <p className="text-gray-500 mb-5 text-sm">
                    {searchQuery.trim()
                      ? `We couldn't find any posts matching "${searchQuery}"`
                      : "No posts of this type yet."}
                  </p>
                  <div className="flex justify-center gap-2">
                    {mediaFilter !== "all" && (
                      <button
                        type="button"
                        onClick={() => setMediaFilter("all")}
                        className="px-4 py-2 border border-gray-300 rounded-md text-xs md:text-sm font-medium hover:bg-gray-50"
                      >
                        Reset filter
                      </button>
                    )}
                    {searchQuery.trim() && onClearSearch && (
                      <button
                        type="button"
                        onClick={onClearSearch}
                        className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 text-xs md:text-sm font-medium"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <h3 className="text-base md:text-lg font-medium text-gray-700 mb-2">
                    No posts available
                  </h3>
                  <p className="text-gray-500 text-sm">Be the first to create a post!</p>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20"
          >
            <FiX size={24} />
          </button>
          <img
            src={lightbox}
            alt="Full size"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-full object-contain rounded-md"
          />
        </div>
      )}
    </div>
  );
}