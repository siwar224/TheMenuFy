const mongoose = require("mongoose");

const EventDishSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  ingredients: { type: [String] },
  pricePerGuest: { 
    type: Number, 
    required: true,
    min: [0, "Le prix ne peut pas être négatif !"],
    set: v => Math.round(v * 100) / 100 // arrondi à 2 décimales
  },
  
  image: { type: String },
  tags: { type: [String] },
  type: { type: String },
  theme: { type: String },
  dietaryRestrictions: { type: [String] },
  createdAt: { type: Date, default: Date.now },
});

// 🔧 Cette ligne évite l'erreur de redéfinition du modèle
module.exports = mongoose.models.EventDish || mongoose.model('EventDish', EventDishSchema);
