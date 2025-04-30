const express = require("express");
const router = express.Router();
const { addReview, getMealKitReviews } = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, addReview);
router.get("/:mealKitId", getMealKitReviews);

module.exports = router;
