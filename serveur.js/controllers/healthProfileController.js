// controllers/healthProfileController.js
const HealthProfile = require('../models/HealthProfile');
const calculateCalories = require('../utils/CalculateCalories');

// Créer ou mettre à jour le profil santé + renvoyer calories pour la redirection
exports.createOrUpdateHealthProfile = async (req, res) => {
  try {
    const userId = req.user.id; // extrait depuis le token JWT par le middleware `protect`
    const { age, gender, weight, height, activityLevel, weightGoal } = req.body;

    if (!age || !gender || !weight || !height || !activityLevel || !weightGoal) {
      return res.status(400).json({ success: false, message: "Champs manquants." });
    }

    const dailyCalories = calculateCalories({ gender, weight, height, age, activityLevel, weightGoal });

    const updatedProfile = await HealthProfile.findOneAndUpdate(
      { userId },
      { age, gender, weight, height, activityLevel, weightGoal, dailyCalories },
      { new: true, upsert: true } // upsert crée le document s'il n'existe pas
    );

    res.status(201).json({
      success: true,
      calories: dailyCalories,
      profile: updatedProfile
    });
  } catch (error) {
    console.error("Erreur création profil santé:", error);
    res.status(500).json({ success: false, message: "Erreur serveur" });
  }
};
exports.getCurrentUserHealthProfile = async (req, res) => {
  try {
    const profile = await HealthProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ message: "Profil non trouvé." });
    res.json(profile);
  } catch (error) {
    console.error("Erreur lors de la récupération du profil santé:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};