const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const userRoutes = require("./routes/userRoutes");
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/api/users", userRoutes);
const MONGODB_URI = "mongodb://localhost:27017/fileUploadDB";
mongoose
  .connect(MONGODB_URI).then(() => {
    console.log("MongoDB Connected");
    app.listen(5000, () => {
      console.log("Server running on http://localhost:5000"); });
  })
  .catch((err) => {
    console.log("MongoDB Error:", err.message); });
