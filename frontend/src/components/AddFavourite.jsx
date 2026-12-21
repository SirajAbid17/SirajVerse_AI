import React, { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiThumbsUp, FiMessageCircle, FiBookmark, FiShare2, FiX } from "react-icons/fi";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Userdatacontext } from "../Context/UserContext";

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

const Avatar = ({ src, alt, className = "", onClick }) => {
  const [failed, setFailed] = useState(false);
  const name = alt || "";
  const initial = name.trim().charAt(0).toUpperCase() || "?";
  const showImage = src && !failed;

  return (
    <div
      onClick={onClick}
      className={`rounded-full border border-gray-200 bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 ${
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

export default function AddFavourite() {
  const { postdata, postsLoading, savedIds, savedLoading, toggleSave } =
    useContext(Userdatacontext);
  const navigate = useNavigate();

  // savedIds ke order mein (naya save pehle)
  const savedPosts = useMemo(() => {
    const byId = new Map((postdata || []).map((p) => [p._id, p]));
    return savedIds.map((id) => byId.get(id)).filter(Boolean);
  }, [postdata, savedIds]);

  const removeSaved = async (postId) => {
    const result = await toggleSave(postId);
    if (!result) return;
    if (result.ok) toast.success("Removed from saved");
    else toast.error(result.message);
  };

  const sharePost = async (postId) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy link");
    }
  };

  if (postsLoading || savedLoading) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 py-8">
        <div className="max-w-2xl mx-auto space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="border border-gray-200 rounded-xl p-5 bg-white animate-pulse"
            >
              <div className="flex gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 w-1/3 bg-gray-200 rounded" />
                  <div className="h-3 w-1/2 bg-gray-100 rounded" />
                </div>
              </div>
              <div className="h-3 bg-gray-200 rounded mb-2" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <ToastContainer position="top-right" autoClose={3000} />
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">Saved Posts</h1>
            <p className="text-sm text-gray-500 mt-1">
              {savedPosts.length} saved post{savedPosts.length === 1 ? "" : "s"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-full text-gray-500 hover:bg-gray-200 transition"
            aria-label="Back"
          >
            <FiX size={20} />
          </button>
        </div>

        {savedPosts.length === 0 ? (
          <div className="text-center py-16 bg-white border border-dashed border-gray-300 rounded-xl">
            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full bg-gray-100">
              <FiBookmark className="text-gray-400" size={28} />
            </div>
            <h3 className="text-base md:text-lg font-medium text-gray-700 mb-2">
              No saved posts yet
            </h3>
            <p className="text-gray-500 text-sm">Posts you save will appear here.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {savedPosts.map((post) => {
              const author = post.author || {};
              const authorName =
                `${author.firstname || ""} ${author.lastname || ""}`.trim() || "Unknown user";
              const likes = post.likes || [];
              const comments = post.comments || [];

              return (
                <article
                  key={post._id}
                  className="border border-gray-200 rounded-xl p-4 md:p-5 shadow-sm bg-white"
                >
                  <header className="flex items-start gap-3 mb-3">
                    <Avatar
                      src={author.profileimg}
                      alt={authorName}
                      className="w-10 h-10"
                      onClick={() =>
                        navigate(author._id ? `/profile/${author._id}` : "/profile")
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate text-sm md:text-base">
                        {authorName}
                      </h3>
                      {author.headline && (
                        <p className="text-xs md:text-sm text-gray-500 truncate">
                          {author.headline}
                        </p>
                      )}
                      {post.createdAt && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {getTimeAgo(post.createdAt)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSaved(post._id)}
                      className="p-2 rounded-full text-amber-600 hover:bg-amber-50 transition"
                      title="Remove from saved"
                    >
                      <FiBookmark size={18} className="fill-current" />
                    </button>
                  </header>

                  {post.headline && (
                    <h4 className="text-base md:text-lg font-semibold text-gray-900 mb-2">
                      {post.headline}
                    </h4>
                  )}

                  {post.description && (
                    <p className="whitespace-pre-line break-words text-gray-700 text-sm md:text-base leading-relaxed line-clamp-4 mb-3">
                      {post.description}
                    </p>
                  )}

                  {post.media && post.mediaType === "image" && (
                    <div className="mb-3 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                      <img
                        src={post.media}
                        alt="Post content"
                        loading="lazy"
                        className="max-h-[320px] w-full object-contain"
                      />
                    </div>
                  )}

                  {post.media && post.mediaType === "video" && (
                    <div className="mb-3 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                      <video controls preload="metadata" className="max-h-[320px] w-full">
                        <source src={post.media} type="video/mp4" />
                      </video>
                    </div>
                  )}

                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
                    <span className="flex items-center gap-1">
                      <FiThumbsUp size={14} />
                      {likes.length}
                    </span>
                    <span className="flex items-center gap-1">
                      <FiMessageCircle size={14} />
                      {comments.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => sharePost(post._id)}
                      className="flex items-center gap-1 hover:text-blue-600"
                    >
                      <FiShare2 size={14} />
                      Share
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}