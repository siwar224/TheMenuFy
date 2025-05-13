const express = require("express");
const router = express.Router();
const ingredientController = require("../controllers/ingredientController");

// Routes pour les ingrédients
router.post("/", ingredientController.createIngredient); // Créer un ingrédient
router.get("/", ingredientController.getAllIngredients); // Récupérer tous les ingrédients
router.get("/:id", ingredientController.getIngredientById); // Récupérer un ingrédient par ID
router.put("/:id", ingredientController.updateIngredient); // Mettre à jour un ingrédient
router.delete("/:id", ingredientController.deleteIngredient); // Supprimer un ingrédient

module.exports = router;
