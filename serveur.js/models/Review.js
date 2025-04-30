const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  mealKit: { type: mongoose.Schema.Types.ObjectId, ref: "MealKit", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String },
  photo: { type: String }, // Optional photo URL
  sentiment: { type: String, enum: ['POSITIVE', 'NEUTRAL', 'NEGATIVE'], default: 'NEUTRAL' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Review", reviewSchema);
