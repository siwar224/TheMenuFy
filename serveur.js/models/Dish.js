const mongoose = require("mongoose");

const DishSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true,
      trim: true
    },
    description: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true
    },
    image: {
      type: String,
      default: "/images/dishes/default.jpg"
    },
    basePrice: {
      type: Number,
      required: true
    },
    allergens: {
      type: [String],
      default: []
    },
    recommendedForEvents: {
      type: [String], // Correspond aux noms des types d'événements
      default: []
    },
    customizationOptions: [
      {
        name: String,
        options: [
          {
            name: String,
            price: {
              type: Number,
              default: 0
            }
          }
        ]
      }
    ],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Dish", DishSchema);