// models/EventType.js
const mongoose = require("mongoose");

const EventTypeSchema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true,
      unique: true,
      trim: true
    },
    description: String,
    imageUrl: String,
    minimumGuestCount: { 
      type: Number, 
      default: 5 
    },
    maximumGuestCount: { 
      type: Number, 
      default: 100 
    },
    themeSuggestions: [String],
    recommendedDishCategories: [String]
  },
  { timestamps: true }
);

module.exports = mongoose.model("EventType", EventTypeSchema);

