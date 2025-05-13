const express = require("express");
const router = express.Router();
const eventController = require('../controllers/EventController');
const { protect } = require("../middleware/authMiddleware");

// Route pour créer un événement
router.post('/events', protect, eventController.createEvent); 

// Route pour récupérer tous les événements d'un utilisateur
router.get('/events', protect, eventController.getUserEvents);

// Route pour récupérer un événement spécifique
router.get('/events/:id', protect, eventController.getEventById); 

// Route pour mettre à jour un événement
router.put('/events/:id', protect, eventController.updateEvent); 

// Route pour supprimer un événement
router.delete('/events/:id', protect, eventController.deleteEvent); 

// Route pour ajouter un plat à un événement
router.put('/events/:eventId/dishes', protect, eventController.addDishToEvent); // Ajout de plat à un événement

// Route pour supprimer un plat d'un événement
router.delete('/events/:eventId/dishes/:dishId', protect, eventController.removeDishFromEvent); // Suppression de plat d'un événement


module.exports = router;
