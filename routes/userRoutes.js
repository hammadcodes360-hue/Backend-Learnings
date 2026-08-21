const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");
const User = require("../models/User");
const upload = require("../config/multer");
router.post("/", upload.single("profileImage"), async (req, res) => {
  try {
    const { name, email } = req.body;
    const profileImage = req.file ? req.file.filename : "";
    const user = await User.create({ name, email, profileImage });
    res.status(201).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message }); }
});
router.get("/", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  } });
router.get("/:id", async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
    return res.status(404).json({ success: false, error: "User not found" }); }
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  } });
router.put("/:id", upload.single("profileImage"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" }); }
    const { name, email } = req.body;
    if (req.file) {
      if (user.profileImage) {
        const oldPath = path.join(__dirname, "..", "uploads", user.profileImage);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        } }
    user.profileImage = req.file.filename;  }
    if (name) user.name = name;
    if (email) user.email = email;
    await user.save();
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    res.status(400).json({ success: false, error: error.message }); } });
router.delete("/:id", async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, error: "User not found" }); }
    if (user.profileImage) {
      const filePath = path.join(__dirname, "..", "uploads", user.profileImage);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      } }
    res.status(200).json({ success: true, message: "User deleted" });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }  });
module.exports = router;
