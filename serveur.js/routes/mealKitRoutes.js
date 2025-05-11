// routes/mealKitRoutes.js
const express = require('express');
const router = express.Router();
const mealKitController = require('../controllers/mealKitController');
const reactionController = require('../controllers/reactionController');
const { protect } = require("../middleware/authMiddleware");
const {
  getRecommendedMealKits,
  getPersonalRecommendations,
  getSmartRecommendations
} = require("../controllers/recommendationController");

// ✅ Routes spécifiques d'abord
router.get('/search', mealKitController.searchMealKits);
router.get('/categories', mealKitController.getCategories);
router.get('/smart-recommendations', protect, getSmartRecommendations);
router.get('/recommended', protect, getRecommendedMealKits);
router.get('/recommended/personal', protect, getPersonalRecommendations);
router.get('/recommended/all', protect, getSmartRecommendations);
router.get('/user/:userId', mealKitController.getMealKitsByUser);
router.get('/personal-recommendations', protect, mealKitController.getPersonalizedRecommendations);

// ✅ Route dynamique à mettre TOUT EN BAS
router.get('/:id', mealKitController.getMealKit);

// ✅ CRUD & autres routes
router.get('/', mealKitController.getAllMealKits);
router.put('/:mealKitId/adjust/:servings', mealKitController.adjustForServings);
router.post('/shopping-list', mealKitController.generateShoppingList);
router.post('/recommend', mealKitController.recommendMealKits);
router.post('/:id/nutritional-info', mealKitController.calculateNutritionalInfo);
router.post('/', protect, mealKitController.createMealKit);
router.put('/:id', mealKitController.updateMealKit);
router.delete('/:id', mealKitController.deleteMealKit);
router.post('/:id/reaction', protect, reactionController.handleReaction);

module.exports = router;
