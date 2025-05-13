const express = require("express");
const router = express.Router();
const eventTypeController = require("../controllers/eventTypeController");
const { protect } = require("../middleware/authMiddleware");

// GET all event types (user's only or public)
router.get('/', protect, eventTypeController.getAllEventTypes);

// GET single event type by ID (with ownership check)
router.get('/:id', protect, eventTypeController.getEventTypeById);

// POST create new event type
router.post('/', protect, eventTypeController.createEventType);

// PUT update event type
router.put('/:id', protect, eventTypeController.updateEventType);

// DELETE event type
router.delete('/:id', protect, eventTypeController.deleteEventType);

module.exports = router;