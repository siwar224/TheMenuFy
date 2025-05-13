const express = require('express');
const router = express.Router();
const dishController = require('../controllers/dishController');
const { protect } = require("../middleware/authMiddleware");

router.get("/", dishController.getAllDishes);
router.get("/:id", dishController.getDishById);
router.get("/event/:eventType", dishController.getDishesByEventType);
router.post("/", protect, dishController.createDish);

module.exports = router;