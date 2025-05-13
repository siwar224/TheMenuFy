const PersonalizedMeal = require("../models/PersonalizedMeal");
const MealKit = require("../models/MealKit");

exports.createPersonalizedMeal = async (req, res) => {
  try {
    const { mealKitId, servings } = req.body;
    const mealKit = await MealKit.findById(mealKitId);

    if (!mealKit) return res.status(404).json({ message: "Kit non trouvé" });

    const ratio = servings / mealKit.baseServings;

    const adjustedIngredients = mealKit.ingredients.map(ing => ({
      ingredient: ing.ingredient,
      quantity: ing.quantity * ratio,
      unit: ing.unit
    }));

    const personalizedMeal = new PersonalizedMeal({
      userId: req.user ? req.user._id : null, // si tu as auth
      originalMealKitId: mealKit._id,
      name: mealKit.name,
      servings,
      ingredients: adjustedIngredients,
      recipeSteps: mealKit.recipeSteps
    });

    await personalizedMeal.save();
    res.status(201).json(personalizedMeal);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
