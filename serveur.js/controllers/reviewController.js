const Review = require("../models/Review");
const { analyzeSentiment } = require("../utils/sentimentHelper");

const addReview = async (req, res) => {
  try {
    const { mealKitId, rating, comment, photo } = req.body;
    const userId = req.user?.id || req.user?._id;

    if (!mealKitId || !rating) {
      return res.status(400).json({ message: "mealKitId and rating are required" });
    }

    const sentiment = await analyzeSentiment(comment || "");

    const newReview = new Review({
      mealKit: mealKitId,
      user: userId,
      rating,
      comment,
      photo,
      sentiment
    });

    await newReview.save();
    res.status(201).json(newReview);
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ message: error.message });
  }
};

const getMealKitReviews = async (req, res) => {
  try {
    const { mealKitId } = req.params;
    const reviews = await Review.find({ mealKit: mealKitId })
      .populate("user", "firstName lastName profilePic")
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addReview, getMealKitReviews };
