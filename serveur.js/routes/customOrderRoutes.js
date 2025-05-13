const express = require("express");
const router = express.Router();
const customOrderController = require("../controllers/customOrderController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, customOrderController.createCustomOrder);
router.get("/my-orders", protect, customOrderController.getUserOrders);

module.exports = router;