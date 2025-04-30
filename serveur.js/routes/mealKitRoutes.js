// routes/mealKitRoutes.js
const express = require('express');
const router = express.Router();
const mealKitController = require('../controllers/mealKitController');
const { protect } = require("../middleware/authMiddleware");

// Routes de consultation (GET)
router.get('/', mealKitController.getAllMealKits); // Nouvelle route pour récupérer tous les kits repas
router.get('/search', mealKitController.searchMealKits); // Recherche spécifique
router.get('/categories', mealKitController.getCategories);

router.get('/user/:userId', mealKitController.getMealKitsByUser);



router.get('/:id', mealKitController.getMealKit); // Détails d'un kit spécifique

// Routes de calcul (POST)
router.put('/:mealKitId/adjust/:servings', mealKitController.adjustForServings); // Ajustement des portions
router.post('/shopping-list', mealKitController.generateShoppingList); // Génération liste de courses
router.post('/recommend', mealKitController.recommendMealKits); // Recommandations personnalisées
router.post('/:id/nutritional-info', mealKitController.calculateNutritionalInfo); // Calcul des informations nutritionnelles

// Routes de gestion CRUD (CREATE, UPDATE, DELETE)
router.post('/', protect,mealKitController.createMealKit); // Création d'un nouveau kit
router.put('/:id', mealKitController.updateMealKit); // Mise à jour d'un kit
router.delete('/:id', mealKitController.deleteMealKit); // Suppression d'un kit

module.exports = router;