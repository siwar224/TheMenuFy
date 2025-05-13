// routes/recommendationRoutes.js
const express = require('express');
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getPersonalizedRecommendations,
  getGlobalRecommendations,
} = require("../controllers/recommendationController");

router.get('/personalized', protect, getPersonalizedRecommendations);
router.get('/global', getGlobalRecommendations);

module.exports = router;
