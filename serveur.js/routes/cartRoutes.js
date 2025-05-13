const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');

// POST /api/cart - Ajouter un article
router.post('/', cartController.addItem);

// POST /api/cart/event - Ajouter un menu d'événement
router.post('/event', cartController.addEventMenu);

// GET /api/cart - Récupérer le panier
router.get('/', cartController.getCart);

// PUT /api/cart/:id - Mettre à jour un article
router.put('/:id', cartController.updateItem);

// DELETE /api/cart/:id - Supprimer un article
router.delete('/:id', cartController.removeItem);

// DELETE /api/cart - Vider le panier
router.delete('/', cartController.clearCart);

module.exports = router;