const Review = require("../models/Review");
const { analyzeSentiment } = require("../utils/sentimentHelper");
const MealKit = require("../models/MealKit");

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
await updateMealKitSentimentStats(mealKitId);
    res.status(201).json(newReview);
  } catch (error) {
    console.error("Error creating review:", error);
    res.status(500).json({ message: error.message });
  }
};

const getMealKitReviews = async (req, res) => {
  try {
    const { mealKitId } = req.params;
    const userId = req.user?._id;

    const reviews = await Review.find({ mealKit: mealKitId })
      .populate("user", "firstName lastName profilePic");

    const globalScore = {
      pos: 0,
      neu: 0,
      neg: 0,
      total: reviews.length,
    };

    let personalScore = 0;
    let personalCount = 0;

    for (const review of reviews) {
      if (review.sentiment === "POSITIVE") globalScore.pos++;
      else if (review.sentiment === "NEGATIVE") globalScore.neg++;
      else globalScore.neu++;

      if (userId && review.user._id.toString() === userId.toString()) {
        personalCount++;
        if (review.sentiment === "POSITIVE") personalScore += 1;
        else if (review.sentiment === "NEGATIVE") personalScore -= 1;
      }
    }

    const personalSentimentScore =
      personalCount > 0 ? personalScore / personalCount : null;

    res.json({
      reviews,
      globalSentiment: {
        score: (globalScore.pos - globalScore.neg) / (globalScore.total || 1),
        ...globalScore,
      },
      personalSentiment: {
        score: personalSentimentScore,
        count: personalCount,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

const updateMealKitSentimentStats = async (mealKitId) => {
  const allReviews = await Review.find({ mealKit: mealKitId });

  let scoreSum = 0;
  let count = allReviews.length;
  let pos = 0, neu = 0, neg = 0;

  for (const r of allReviews) {
    if (r.sentiment === "POSITIVE") { scoreSum += 1; pos++; }
    else if (r.sentiment === "NEGATIVE") { scoreSum -= 1; neg++; }
    else { neu++; }
  }

  const avgSentiment = count > 0 ? scoreSum / count : 0;

  await MealKit.findByIdAndUpdate(mealKitId, {
    overallSentimentScore: avgSentiment,
    positiveReviewCount: pos,
    neutralReviewCount: neu,
    negativeReviewCount: neg,
  });
};

module.exports = { addReview, getMealKitReviews,updateMealKitSentimentStats };
