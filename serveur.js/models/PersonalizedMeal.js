const mongoose = require('mongoose');

const personalizedMealSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // optionnel
  originalMealKitId: { type: mongoose.Schema.Types.ObjectId, ref: 'MealKit', required: true },
  name: { type: String, required: true },
  servings: { type: Number, required: true },
  ingredients: [
    {
      ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' },
      quantity: Number,
      unit: String
    }
  ],
  recipeSteps: [
    {
      step: Number,
      description: String,
      tips: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PersonalizedMeal', personalizedMealSchema);
