const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const { getUserProfile } = require("../controllers/userController");

// Protected route
router.get("/profile", protect, getUserProfile);

module.exports = router;