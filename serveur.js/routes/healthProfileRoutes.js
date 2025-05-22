// routes/healthProfileRoutes.js
const express = require("express");
const router = express.Router();
const { createOrUpdateHealthProfile, getCurrentUserHealthProfile } = require("../controllers/healthProfileController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createOrUpdateHealthProfile);
router.get("/me", protect, getCurrentUserHealthProfile);

module.exports = router;
