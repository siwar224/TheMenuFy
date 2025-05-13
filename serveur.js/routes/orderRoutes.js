const express = require('express');
const router = express.Router();
const { 
  getCart,
  updateCart,
  updateItemQuantity,
  removeItem,
  createCart
} = require('../controllers/orderController');
const { protect } = require("../middleware/authMiddleware");

// Récupérer le panier
router.get('/cart', protect, getCart);

// Mise à jour complète du panier (événement + items)
router.put('/cart', protect, updateCart);

// Mise à jour quantité d'un item
router.put('/items/:itemId/quantity', protect, updateItemQuantity);

// Supprimer un item
router.delete('/items/:itemId', protect, removeItem);
router.post('/cart', protect, createCart);

module.exports = router;