// routes/mealKitRoutes.js
const express = require('express');
const router = express.Router();
const mealKitController = require('../controllers/mealKitController');
const reactionController     = require('../controllers/reactionController');
const { protect } = require("../middleware/authMiddleware");
const { getRecommendedMealKits,getPersonalRecommendations,getSmartRecommendations   } = require("../controllers/recommendationController");

// Routes de consultation (GET)
router.get('/', mealKitController.getAllMealKits); // Nouvelle route pour récupérer tous les kits repas
router.get('/search', mealKitController.searchMealKits); // Recherche spécifique
router.get('/categories', mealKitController.getCategories);
router.get("/recommended", mealKitController.getRecommendedMealKits);
router.get('/user/:userId', mealKitController.getMealKitsByUser);
router.get("/personal-recommendations", protect, mealKitController.getPersonalizedRecommendations);
router.get('/:id', mealKitController.getMealKit); // Détails d'un kit spécifique
router.get("/smart-recommendations", protect, mealKitController.getSmartRecommendations);
router.get("/recommended", protect, getRecommendedMealKits);
router.get("/recommended/personal", protect, getPersonalRecommendations);
router.get("/recommended/all", protect, getSmartRecommendations);

// Routes de calcul (POST)
router.put('/:mealKitId/adjust/:servings', mealKitController.adjustForServings); // Ajustement des portions
router.post('/shopping-list', mealKitController.generateShoppingList); // Génération liste de courses
router.post('/recommend', mealKitController.recommendMealKits); // Recommandations personnalisées
router.post('/:id/nutritional-info', mealKitController.calculateNutritionalInfo); // Calcul des informations nutritionnelles

// Routes de gestion CRUD (CREATE, UPDATE, DELETE)
router.post('/', protect,mealKitController.createMealKit); // Création d'un nouveau kit
router.put('/:id', mealKitController.updateMealKit); // Mise à jour d'un kit
router.delete('/:id', mealKitController.deleteMealKit); // Suppression d'un kit



// New routes for reactions and comments
router.post('/:id/reaction', protect, reactionController.handleReaction);

module.exports = router;