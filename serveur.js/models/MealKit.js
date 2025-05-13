const mongoose = require("mongoose");

const mealKitSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  category: { type: String },  // Catégorie libre, sans restriction
  difficulty: { type: Number, min: 1, max: 5 },
  preparationTime: { type: Number },
  cookingTime: { type: Number },
  baseServings: { type: Number, default: 2 },
  price: { type: Number, required: true },
  tags: [{ type: String }], // Doit contenir des valeurs comme "athlete", "diabetic"

  ingredients: [{
    ingredient: { type: mongoose.Schema.Types.ObjectId, ref: 'Ingredient' },
    quantity: { type: Number },
    unit: { type: String }
  }],
  recipeSteps: [{
    step: { type: Number },
    description: { type: String },
    tips: { type: String },
    images: {
      type: [String],
      validate: [{
        validator: function(arr) {
          return arr.length <= 5; // Maximum 5 images par étape
        },
        message: 'Maximum 5 images par étape!'
      }]
    }
  }],
  images: [String],
  nutritionalInfo: {
    calories: Number,
    proteins: Number,
    carbs: Number,
    fats: Number  
  },
  overallSentimentScore: { type: Number, default: 0 },
positiveReviewCount: { type: Number, default: 0 },
negativeReviewCount: { type: Number, default: 0 },
neutralReviewCount: { type: Number, default: 0 },
createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
// Add reaction fields
likes: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
}],
dislikes: [{
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User'
}],

},



 { timestamps: true });


module.exports = mongoose.model('MealKit', mealKitSchema); // Exportation correcte du modèle
