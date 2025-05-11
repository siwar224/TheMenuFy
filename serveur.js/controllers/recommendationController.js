const MealKit = require("../models/MealKit");
const User = require("../models/User");
const Review = require("../models/Review");
exports.getRecommendedMealKits = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });

    const { favoriteCuisines = [], healthProfile = "none" } = user.preferences;

    // Critères de recherche personnalisée
    const filters = {
      $or: [
        { category: { $in: favoriteCuisines } },
        { tags: { $in: [healthProfile] } },
      ],
      overallSentimentScore: { $gte: 0.5 }, // Seulement les bien notés
    };

    const recommendedKits = await MealKit.find(filters).sort({ overallSentimentScore: -1 }).limit(10);

    res.status(200).json(recommendedKits);
  } catch (error) {
    console.error("Erreur de recommandation :", error);
    res.status(500).json({ message: "Erreur lors du chargement des recommandations" });
  }
};
exports.getPersonalRecommendations = async (req, res) => {
    try {
      const userId = req.user.id;
  
      // 1. Récupérer tous les reviews positifs (ou neutres) de cet utilisateur
      const userReviews = await Review.find({
        user: userId,
        sentiment: { $in: ["POSITIVE", "NEUTRAL"] },
      }).populate("mealKit");
  
      // 2. Extraire les kits depuis les reviews
      const recommendedKits = userReviews.map((review) => review.mealKit);
  
      res.json(recommendedKits);
    } catch (error) {
      console.error("Erreur dans les recommandations personnelles :", error);
      res.status(500).json({ message: "Erreur du serveur" });
    }
  };
  exports.getSmartRecommendations = async (req, res) => {
    try {
      const userId = req.user?.id;
      console.log("✅ Appel reçu sur /smart-recommendations avec userId:", userId);
  
      if (!userId) return res.status(401).json({ message: "Utilisateur non authentifié" });
  
      const user = await User.findById(userId);
      if (!user) return res.status(404).json({ message: "Utilisateur non trouvé" });
  
      console.log("🧠 Profil utilisateur :", user.preferences);
  
      const healthProfile = user?.preferences?.healthProfile;
      let globalFilter = { overallSentimentScore: { $gte: 0.5 } };
  
      if (healthProfile && healthProfile !== "none") {
        globalFilter["tags"] = healthProfile;
      }
  
      console.log("🔍 Filtre global :", globalFilter);
  
      const topRated = await MealKit.find(globalFilter);
      console.log("🥇 Kits bien notés :", topRated.length);
  
      const personalReviews = await Review.find({
        user: userId,
        sentiment: { $in: ["POSITIVE", "NEUTRAL"] },
      }).populate("mealKit");
  
      console.log("🗣️ Reviews personnelles :", personalReviews.length);
  
      const personalLiked = personalReviews.map((r) => r.mealKit);
  
      const allRecommended = [...topRated];
      personalLiked.forEach((kit) => {
        if (!allRecommended.find((k) => k._id.toString() === kit._id.toString())) {
          allRecommended.push(kit);
        }
      });
  
      res.json(allRecommended);
    } catch (err) {
      console.error("❌ Erreur dans getSmartRecommendations:", err);
      res.status(500).json({ message: "Erreur serveur", error: err.message });
    }
  };
  