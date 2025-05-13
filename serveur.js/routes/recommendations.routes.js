const express = require('express');
const router = express.Router();
const Comment = require('../models/Review'); // ou ton modèle d’avis
const MealKit = require('../models/MealKit'); // ou ton modèle de plat/kit
const mongoose = require('mongoose');
const { protect } = require("../middleware/authMiddleware");

// Recommandations personnalisées : à partir des likes ou sentiments de l’utilisateur
router.get('/personalized',protect, async (req, res) => {
    const userId = req.user.id; // JWT middleware doit injecter `req.user`
  
    try {
      // Récupérer les commentaires positifs de cet utilisateur
      const likedComments = await Comment.find({
        userId: new mongoose.Types.ObjectId(userId),
        sentiment: 'positive', // ou { sentimentScore: { $gt: 0.5 } } si c'est un score
      });
  
      const likedKitIds = likedComments.map(c => c.mealKitId);
  
      // Option : remove duplicates avec Set
      const uniqueKitIds = [...new Set(likedKitIds.map(id => id.toString()))];
  
      const recommendedKits = await MealKit.find({ _id: { $in: uniqueKitIds } });
  
      res.json(recommendedKits);
    } catch (err) {
      console.error('Erreur recommandations personnalisées :', err);
      res.status(500).json({ error: 'Erreur serveur' });
    }
  });
  

// Recommandations globales : top plats/recettes populaires
router.get('/global', async (req, res) => {
  try {
    // Option simple : les plats avec le plus de commentaires positifs
    const positiveCounts = await Comment.aggregate([
      { $match: { sentiment: 'positive' } },
      {
        $group: {
          _id: '$mealKitId',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 6 }, // ou plus
    ]);

    const ids = positiveCounts.map(c => c._id);

    const topKits = await MealKit.find({ _id: { $in: ids } });

    res.json(topKits);
  } catch (err) {
    console.error('Erreur recommandations globales :', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

module.exports = router;
