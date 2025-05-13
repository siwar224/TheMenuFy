const mongoose = require("mongoose");

const ingredientSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  category: { type: String },
  unit: { type: String }, // g, ml, etc.
  pricePerUnit: { type: Number },
  image: {
    type: String,
    default: "" // Vous pouvez mettre une URL par défaut ou null
  }
});

// Exporter le modèle Ingredient
module.exports = mongoose.model("Ingredient", ingredientSchema);
