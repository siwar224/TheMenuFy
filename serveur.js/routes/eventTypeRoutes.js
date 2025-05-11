const express = require("express");
const router = express.Router();
const eventTypeController = require("../controllers/eventTypeController");
const { protect } = require("../middleware/authMiddleware");

// Remove middleware for now
router.get("/",protect ,eventTypeController.getAllEventTypes);
router.get("/:id",protect ,eventTypeController.getEventTypeById);
router.post("/",protect ,eventTypeController.createEventType); // Remove protect and admin middleware

module.exports = router;