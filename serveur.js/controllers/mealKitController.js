// controllers/mealKitController.js
const MealKit = require('../models/MealKit'); // Assurez-vous que le chemin est correct
// Créer un kit repas
// Créer un kit repas avec `new` et `save`
const Ingredient = require('../models/Ingredient'); 
const User = require("../models/User");


exports.getMealKitsByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const mealKits = await MealKit.find({ createdBy: userId }); // Match user ObjectId
    res.json(mealKits);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

exports.createMealKit = async (req, res) => {
  try {
    const { baseServings, ingredients, ...mealKitData } = req.body;

    // Préparer les ingrédients correctement
    const mealKitIngredients = [];

    for (const item of ingredients) {
      // On cherche l'ingrédient avec son _id
      let existingIngredient = await Ingredient.findById(item.ingredient);

      if (!existingIngredient) {
        // Si l'ingrédient n'existe pas, on renvoie une erreur
        return res.status(400).json({ message: `Ingrédient avec ID ${item.ingredient} non trouvé.` });
      }

      // Ajouter l'ingrédient (en utilisant son _id) à la liste des ingrédients du mealKit
      mealKitIngredients.push({
        ingredient: existingIngredient._id,
        quantity: item.quantity,
        unit: item.unit
      });
    }

    // Calcul du prix automatique si pas fourni
    if (!mealKitData.price) {
      const totalPrice = await Promise.all(
        mealKitIngredients.map(async (item) => {
          const ing = await Ingredient.findById(item.ingredient);
          return ing.pricePerUnit * item.quantity;
        })
      );
      mealKitData.price = totalPrice.reduce((acc, price) => acc + price, 0) * 1.2; // Marge de 20%
    }

    // Affecter les ingrédients au MealKit
    mealKitData.ingredients = mealKitIngredients;
    mealKitData.baseServings = baseServings || 2; // Valeur par défaut si nécessaire

    mealKitData.createdBy = req.user.id;
    // Créer le meal kit
    const mealKit = new MealKit(mealKitData);
    await mealKit.save();   
    await User.findByIdAndUpdate(mealKit.createdBy, {
      $push: { mealKits: mealKit._id }
    });

    res.status(201).json(mealKit);

  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};
exports.getUserMealKits = async (req, res) => {
  try {
    const { userId } = req.params;
    const kits = await MealKit.find({ createdBy: userId }).populate("ingredients.ingredient");
    res.status(200).json(kits);
  } catch (error) {
    console.error("Error getting user's meal kits:", error);
    res.status(500).json({ message: "Server error" });
  }
};


exports.getMealKit = async (req, res) => {
  try {
    const mealKit = await MealKit.findById(req.params.id)
      .populate({
        path: 'ingredients.ingredient',
        select: 'name category unit pricePerUnit' // Sélectionnez les champs nécessaires
      });

    if (!mealKit) {
      return res.status(404).json({ message: "Meal kit not found" });
    }

    // Synchroniser les unités avec les ingrédients peuplés
    const synchronizedMealKit = mealKit.toObject();
    
    synchronizedMealKit.ingredients = synchronizedMealKit.ingredients.map(item => {
      if (item.ingredient) {
        return {
          ...item,
          unit: item.ingredient.unit, // Prendre l'unité de l'ingrédient référencé
          // Conserver la quantité originale du mealKit
          ingredient: {
            _id: item.ingredient._id,
            name: item.ingredient.name,
            category: item.ingredient.category,
            pricePerUnit: item.ingredient.pricePerUnit
          }
        };
      }
      return item;
    });

    res.json(synchronizedMealKit);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Méthodes manquantes pour les routes PUT et DELETE
exports.updateMealKit = async (req, res) => {
  try {
    const updatedMealKit = await MealKit.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updatedMealKit);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteMealKit = async (req, res) => {
  try {
    await MealKit.findByIdAndDelete(req.params.id);
    res.json({ message: "Meal kit deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Ajuster les quantités pour X personnes
exports.adjustForServings = async (req, res) => {
  try {
    const { mealKitId, servings } = req.params;
    const mealKit = await MealKit.findById(mealKitId);
    
    if (!mealKit) return res.status(404).json({ message: "Kit non trouvé" });

    const ratio = servings / mealKit.baseServings;
    const adjustedIngredients = mealKit.ingredients.map(ing => ({
      ...ing.toObject(),
      quantity: ing.quantity * ratio
    }));

    res.json({
      ...mealKit.toObject(),
      ingredients: adjustedIngredients,
      adjustedServings: parseInt(servings)
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};
// Dans mealKitController.js
exports.recommendMealKits = async (req, res) => {
  const { preferences, allergies } = req.body;
  
  const query = {
    $and: [
      { category: { $in: preferences.categories } },
      { 'ingredients.ingredient': { $nin: allergies } }
    ]
  };

  const mealKits = await MealKit.find(query)
    .limit(5)
    .sort({ popularity: -1 });

  res.json(mealKits);
};
exports.generateShoppingList = async (req, res) => {
  const { mealKitIds, servings } = req.body;
  
  const mealKits = await MealKit.find({ _id: { $in: mealKitIds } });
  
  const shoppingList = mealKits.reduce((list, mealKit) => {
    const ratio = servings / mealKit.baseServings;
    
    mealKit.ingredients.forEach(ing => {
      const existing = list.find(item => item.ingredient.equals(ing.ingredient));
      
      if (existing) {
        existing.quantity += ing.quantity * ratio;
      } else {
        list.push({
          ingredient: ing.ingredient,
          quantity: ing.quantity * ratio,
          unit: ing.unit
        });
      }
    });
    
    return list;
  }, []);

  // Populate les infos des ingrédients
  const populatedList = await Ingredient.populate(shoppingList, { path: 'ingredient' });
  
  res.json(populatedList);
};
exports.searchMealKits = async (req, res) => {
  const { query, maxTime, categories, page = 1, limit = 10, sort = 'popularity', allergies, ingredients } = req.query;

  try {
    // Valider le sort
    const validSortFields = ['popularity', 'name', 'preparationTime'];
    if (!validSortFields.includes(sort)) {
      return res.status(400).json({ message: 'Critère de tri invalide.' });
    }

    // Construire la requête de recherche
    const searchQuery = {
      $and: []
    };

    // Ajouter la recherche par texte (nom ou description)
    if (query) {
      searchQuery.$and.push({
        $or: [
          { name: { $regex: query, $options: 'i' } },
          { description: { $regex: query, $options: 'i' } }
        ]
      });
    }

    // Filtrer par temps de préparation
    if (maxTime) {
      if (isNaN(maxTime)) {
        return res.status(400).json({ message: 'Le temps maximal doit être un nombre.' });
      }
      searchQuery.$and.push({
        $expr: { 
          $lte: [ { $add: ["$preparationTime", "$cookingTime"] }, parseInt(maxTime) ] }
      });
    }

    // Filtrer par catégories
    if (categories) {
      searchQuery.$and.push({
        category: { $in: categories.split(',') }
      });
    }

    // Exclure les kits repas avec des ingrédients allergènes
    if (allergies) {
      const allergiesList = allergies.split(',').map(allergy => mongoose.Types.ObjectId(allergy));
      if (allergiesList.some(id => !mongoose.Types.ObjectId.isValid(id))) {
        return res.status(400).json({ message: 'Un ou plusieurs identifiants d\'allergie sont invalides.' });
      }
      searchQuery.$and.push({
        'ingredients.ingredient': { $nin: allergiesList }
      });
    }

    // Filtrer par ingrédients requis
    if (ingredients) {
      const ingredientsList = ingredients.split(',').map(ingredient => mongoose.Types.ObjectId(ingredient));
      if (ingredientsList.some(id => !mongoose.Types.ObjectId.isValid(id))) {
        return res.status(400).json({ message: 'Un ou plusieurs identifiants d\'ingrédient sont invalides.' });
      }
      searchQuery.$and.push({
        'ingredients.ingredient': { $in: ingredientsList }
      });
    }

    // Calculer le nombre total de résultats
    const totalResults = await MealKit.countDocuments(searchQuery);

    // Recherche dans les kits repas
    let mealKits = await MealKit.find(searchQuery)
      .skip((page - 1) * limit)
      .limit(parseInt(limit))
      .sort({ [sort]: -1 })
      .populate('ingredients.ingredient', 'name unit');  // Populer les ingrédients avec leur nom et unité

    // Vérifier si des résultats ont été trouvés
    if (!mealKits || mealKits.length === 0) {
      return res.status(404).json({ message: 'Aucun kit repas trouvé selon les critères spécifiés.' });
    }

    // Retourner les résultats
    res.json({
      mealKits,
      totalResults,
      page: parseInt(page),
      totalPages: Math.ceil(totalResults / limit)
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Erreur serveur lors de la recherche des kits repas.' });
  }
};

// Récupérer tous les kits repas
exports.getAllMealKits = async (req, res) => {
  try {
    const mealKits = await MealKit.find().populate('ingredients.ingredient');
    res.json(mealKits);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// Récupérer toutes les catégories uniques
exports.getCategories = async (req, res) => {
  try {
    // Récupérer les catégories uniques depuis la collection MealKit
    const categories = await MealKit.distinct('category');

    // Vérification si des catégories ont été récupérées
    if (!categories || categories.length === 0) {
      return res.status(404).json({ message: 'Aucune catégorie trouvée' });
    }

    // Envoi des catégories sous forme de JSON
    res.json(categories);
  } catch (error) {
    // Retourner une erreur plus détaillée en cas d'exception
    console.error('Erreur lors de la récupération des catégories:', error);
    res.status(500).json({ message: 'Erreur du serveur, veuillez réessayer plus tard' });
  }
};


exports.calculateNutritionalInfo = async function(id, servings, per100g = false) {
  try {
    // Récupérer le kit de repas
    const mealKit = await MealKit.findById(id).populate('ingredients.ingredient');
    
    if (!mealKit) {
      throw new Error('Kit de repas non trouvé');
    }

    // Calcul des informations nutritionnelles de base (par portion ou par 100g)
    const totalCalories = mealKit.nutritionalInfo.calories * servings;
    const totalProteins = mealKit.nutritionalInfo.proteins * servings;
    const totalCarbs = mealKit.nutritionalInfo.carbs * servings;
    const totalFats = mealKit.nutritionalInfo.fats * servings;

    // Si l'on souhaite des informations nutritionnelles par 100g, calculer le poids total des ingrédients
    if (per100g) {
      let totalWeight = 0;

      // Calculer le poids total des ingrédients dans le kit de repas
      mealKit.ingredients.forEach(ingredient => {
        const quantity = ingredient.quantity;
        const ingredientWeight = ingredient.ingredient?.weight || 0;  // Poids de l'ingrédient par unité (en g)
        totalWeight += quantity * ingredientWeight;
      });

      // Si le poids total est nul ou non défini, retournez un message d'erreur
      if (totalWeight === 0) {
        throw new Error('Poids des ingrédients non défini');
      }

      // Calculer les informations nutritionnelles par 100g
      return {
        calories: (totalCalories / totalWeight) * 100,
        proteins: (totalProteins / totalWeight) * 100,
        carbs: (totalCarbs / totalWeight) * 100,
        fats: (totalFats / totalWeight) * 100,
      };
    }

    // Retourner les informations nutritionnelles ajustées en fonction des portions
    return {
      calories: totalCalories,
      proteins: totalProteins,
      carbs: totalCarbs,
      fats: totalFats,
    };
  } catch (error) {
    console.error('Erreur lors du calcul des informations nutritionnelles :', error);
    throw error;
  }
};
exports.getRecommendedMealKits = async (req, res) => {
  try {
    const kits = await MealKit.find({ overallSentimentScore: { $gt: 0.5 } }) // Seuil configurable
      .sort({ overallSentimentScore: -1 })
      .limit(10); // Limite facultative
    res.json(kits);
  } catch (error) {
    console.error("Erreur recommandation globale:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
exports.getPersonalizedRecommendations = async (req, res) => {
  try {
    const userId = req.user.id;

    // Trouver tous les avis positifs de ce user
    const reviews = await Review.find({ user: userId, sentiment: "POSITIVE" });

    const likedKitIds = reviews.map((r) => r.mealKit.toString());

    // Supprimer les doublons (au cas où)
    const uniqueKitIds = [...new Set(likedKitIds)];

    const kits = await MealKit.find({ _id: { $in: uniqueKitIds } });

    res.json(kits);
  } catch (error) {
    console.error("Erreur recommandation personnalisée:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
exports.getSmartRecommendations = async (req, res) => {
  try {
    const user = req.user;

    // Charger les infos du user avec ses préférences
    const fullUser = await User.findById(user.id);
    if (!fullUser) return res.status(404).json({ message: "Utilisateur introuvable" });

    const preferences = fullUser.preferences || {};
    const { favoriteCuisines = [], healthProfile, allergens = [] } = preferences;

    // Étape 1: Lister les kits compatibles
    let filters = {};

    if (favoriteCuisines.length > 0) {
      filters.cuisine = { $in: favoriteCuisines };
    }

    // Exclure les kits qui contiennent des ingrédients allergènes
    if (allergens.length > 0) {
      filters["ingredients.name"] = { $nin: allergens };
    }

    // Ajouter un filtre par tag selon healthProfile
    if (healthProfile && healthProfile !== "none") {
      filters.tags = { $in: [healthProfile] }; // Ex: "diabetic", "athlete"
    }

    const matchingKits = await MealKit.find(filters).sort({ overallSentimentScore: -1 });

    res.json(matchingKits);
  } catch (error) {
    console.error("Erreur dans la recommandation intelligente:", error);
    res.status(500).json({ message: "Erreur serveur" });
  }
};
