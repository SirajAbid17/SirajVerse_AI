const mongoose = require("mongoose");
const Users = require("../models/user");
const Postmodel = require("../models/Postmodels");

// GET /api/saved  -> { savedIds: [...] }  (naya save sab se pehle)
const getSavedPosts = async (req, res) => {
  try {
    const user = await Users.findById(req.user.id).select("+savedPosts");
    if (!user) return res.status(404).json({ message: "User not found" });

    const savedIds = (user.savedPosts || []).map(String).reverse();
    return res.status(200).json({ savedIds });
  } catch (error) {
    console.error("Get saved posts error:", error);
    return res.status(500).json({ message: "Unable to fetch saved posts" });
  }
};

// PUT /api/posts/:postId/save
const savePost = async (req, res) => {
  try {
    const { postId } = req.params;
    if (!mongoose.isValidObjectId(postId) || !(await Postmodel.exists({ _id: postId }))) {
      return res.status(404).json({ message: "Post not found" });
    }

    // $addToSet: same post do dafa save nahi hoti
    const user = await Users.findByIdAndUpdate(req.user.id, {
      $addToSet: { savedPosts: postId },
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ saved: true, postId });
  } catch (error) {
    console.error("Save post error:", error);
    return res.status(500).json({ message: "Unable to save post" });
  }
};

// DELETE /api/posts/:postId/save
const unsavePost = async (req, res) => {
  try {
    const { postId } = req.params;
    if (!mongoose.isValidObjectId(postId)) {
      return res.status(404).json({ message: "Post not found" });
    }

    const user = await Users.findByIdAndUpdate(req.user.id, {
      $pull: { savedPosts: postId },
    });
    if (!user) return res.status(404).json({ message: "User not found" });

    return res.status(200).json({ saved: false, postId });
  } catch (error) {
    console.error("Unsave post error:", error);
    return res.status(500).json({ message: "Unable to remove saved post" });
  }
};

module.exports = { getSavedPosts, savePost, unsavePost };