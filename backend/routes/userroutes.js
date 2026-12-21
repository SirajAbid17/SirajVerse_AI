const express = require("express");
const mongoose = require("mongoose");
const isauthuser = require("../middleware/isauth");
const { currentusers, saveprofileusers } = require("../controler/usercontroler");
const uploads = require("../middleware/fileuploadmulter");
const Users = require("../models/user");

const userroute = express.Router();

userroute.get("/currentuser", isauthuser, currentusers);
userroute.put(
  "/updateprofile",
  isauthuser,
  uploads.fields([
    { name: "profileimg", maxCount: 1 },
    { name: "coverimg", maxCount: 1 },
  ]),
  saveprofileusers
);

userroute.get("/users", isauthuser, async (req, res) => {
  try {
    const users = await Users.find().select("-password -email");
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// Kisi bhi user ki profile (Viewprofile.jsx isay use karta hai)
userroute.get("/profile/:id", isauthuser, async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "User not found" });
    }
    const user = await Users.findById(req.params.id).select("-password -email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching profile" });
  }
});

userroute.get("/user/:id", isauthuser, async (req, res, next) => {
  // "/user/posts" ko aagay Postroutes tak jaane dein
  if (!mongoose.isValidObjectId(req.params.id)) return next();

  try {
    const user = await Users.findById(req.params.id).select("-password -email");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching user" });
  }
});

module.exports = userroute;