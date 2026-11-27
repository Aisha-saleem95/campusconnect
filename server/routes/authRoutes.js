
const express = require("express");
const router = express.Router();

const {
  signup,
  login,
  updateProfile,
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Signup route
router.post("/signup", signup);

// Login route
router.post("/login", login);

// Update profile route
router.put("/profile", protect, updateProfile);

module.exports = router;
