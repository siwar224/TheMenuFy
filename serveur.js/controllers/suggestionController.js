const User = require("../models/User");
const MealKit = require("../models/MealKit");

// 📦 Suggest Meal Kits for User
const getSuggestedMealKits = async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { favoriteCuisines, allergens, dislikes, healthProfile } = user.preferences;

    // Step 1: Basic query on cuisines and health tags
    let query = {};

    if (favoriteCuisines.length > 0) {
      query.cuisine = { $in: favoriteCuisines };
    }

    if (healthProfile && healthProfile !== "none") {
      query.tags = { $in: [healthProfile.toLowerCase()] };
    }

    const mealKits = await MealKit.find(query).populate("createdBy", "firstName lastName");

    // Step 2: Filter out based on allergens and dislikes
    const safeMealKits = mealKits.filter(kit => {
      const ingredientNames = kit.ingredients.map(i => i.name.toLowerCase());

      const hasAllergen = allergens.some(allergen =>
        ingredientNames.includes(allergen.toLowerCase())
      );

      const hasDislike = dislikes.some(dislike =>
        ingredientNames.includes(dislike.toLowerCase()) ||
        kit.title.toLowerCase().includes(dislike.toLowerCase())
      );

      return !hasAllergen && !hasDislike;
    });

    res.json(safeMealKits);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { getSuggestedMealKits };
