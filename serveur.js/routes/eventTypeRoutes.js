const express = require("express");
const router = express.Router();
const eventTypeController = require("../controllers/eventTypeController");

// Remove middleware for now
router.get("/", eventTypeController.getAllEventTypes);
router.get("/:id", eventTypeController.getEventTypeById);
router.post("/", eventTypeController.createEventType); // Remove protect and admin middleware

module.exports = router;

