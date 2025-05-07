const mongoose = require('mongoose');

const CartItemSchema = new mongoose.Schema({
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  dish: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dish',
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  selectedCustomizations: [{
    optionName: String,
    selectedOption: {
      name: String,
      price: Number
    }
  }],
  specialInstructions: String,
  eventType: String,
  eventDate: Date,
  guestCount: Number,
  theme: String,
  requirements: String,
  addedAt: {
    type: Date,
    default: Date.now,
    expires: 60 * 60 * 24 * 30 // 30 jours d'expiration
  }
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index composite pour améliorer les performances
CartItemSchema.index({ sessionId: 1, dish: 1 });

// Champ virtuel pour le calcul du prix
CartItemSchema.virtual('totalPrice').get(function() {
  const basePrice = this.dish?.basePrice || 0;
  const customPrice = this.selectedCustomizations?.reduce(
    (sum, opt) => sum + (opt.selectedOption?.price || 0),
    0
  ) || 0;
  return (basePrice + customPrice) * this.quantity;
});

// Méthode statique pour nettoyer les paniers expirés
CartItemSchema.statics.cleanExpired = async function() {
  return this.deleteMany({ addedAt: { $lt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } });
};

module.exports = mongoose.model('Cart', CartItemSchema);