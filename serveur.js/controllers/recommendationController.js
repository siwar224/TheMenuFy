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
      const userId = req.user.id;
  
      // 1. Charger le profil utilisateur (pour le filtre santé)
      const user = await User.findById(userId);
      const healthProfile = user?.preferences?.healthProfile;
  
      // 2. Globalement bien notés (score ≥ 0.5)
      let globalFilter = { overallSentimentScore: { $gte: 0.5 } };
  
      // Ajoute un filtre par tag santé si profil renseigné (ex: "athlete")
      if (healthProfile && healthProfile !== "none") {
        globalFilter["tags"] = healthProfile; // On suppose que MealKit.tags inclut ["athlete", "diabetic", etc.]
      }
  
      const topRated = await MealKit.find(globalFilter);
  
      // 3. Avis positifs ou neutres de l'utilisateur (sentiment personnel)
      const personalReviews = await Review.find({
        user: userId,
        sentiment: { $in: ["POSITIVE", "NEUTRAL"] },
      }).populate("mealKit");
  
      // 4. Extraire les kits aimés
      const personalLiked = personalReviews.map((r) => r.mealKit);
  
      // 5. Fusionner sans doublons
      const allRecommended = [...topRated];
      personalLiked.forEach((kit) => {
        if (!allRecommended.find((k) => k._id.toString() === kit._id.toString())) {
          allRecommended.push(kit);
        }
      });
  
      res.json(allRecommended);
    } catch (error) {
      console.error("Erreur recommandations avec filtre santé :", error);
      res.status(500).json({ message: "Erreur du serveur" });
    }
  };