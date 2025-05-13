const express = require("express");
const router = express.Router();
const eventDishController = require("../controllers/eventDishController");

// Route pour suggérer des plats selon l'événement
router.get("/suggestions/:eventId", eventDishController.suggestDishesForEvent);

// Route pour ajouter un plat à un événement
router.post("/:eventId/dishes", eventDishController.addDishToEvent);  // Ajoute un plat à l'événement

// Route pour supprimer un plat d'un événement
router.delete("/:eventId/dishes/:dishId", eventDishController.removeDishFromEvent);  // Supprime un plat de l'événement

// (Optionnel) Tu peux aussi ajouter les CRUD si besoin :
router.post("/", eventDishController.createEventDish);
router.get("/", eventDishController.getAllEventDishes);
router.get("/:id", eventDishController.getEventDishById);
router.put("/:id", eventDishController.updateEventDish);
router.delete("/:id", eventDishController.deleteEventDish);

module.exports = router;
