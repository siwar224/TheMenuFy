const express = require("express");
const router = express.Router();
const { getSuggestedMealKits } = require("../controllers/suggestionController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getSuggestedMealKits);

module.exports = router;
