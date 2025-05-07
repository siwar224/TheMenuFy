const express = require('express');
const router = express.Router();
const HealthProfile = require('../models/HealthProfile');
const calculateCalories = require('../utils/CalculateCalories');

// 🔹 Créer un profil santé
router.post('/', async (req, res) => {
    const { userId, age, gender, weight, height, activityLevel, weightGoal } = req.body;
  
    // Validate required fields
    const requiredFields = ['userId', 'age', 'gender', 'weight', 'height', 'activityLevel', 'weightGoal'];
    const missingFields = requiredFields.filter(field => !req.body[field]);
    
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missingFields.join(', ')}`
      });
    }
  
    try {
      // Validate numeric fields
      if (isNaN(age) || isNaN(weight) || isNaN(height)) {
        return res.status(400).json({
          success: false,
          message: 'Age, weight, and height must be numbers'
        });
      }
  
      const dailyCalories = calculateCalories({ 
        gender, 
        weight: parseFloat(weight), 
        height: parseFloat(height), 
        age: parseInt(age), 
        activityLevel, 
        weightGoal 
      });
  
      const healthProfile = new HealthProfile({
        userId,
        age,
        gender,
        weight,
        height,
        activityLevel,
        weightGoal,
        dailyCalories
      });
  
      await healthProfile.save();
      
      res.status(201).json({
        success: true,
        dailyCalories,
        profile: healthProfile
      });
  
    } catch (error) {
      console.error('Error:', error);
      res.status(500).json({ 
        success: false,
        message: error.message || 'Error creating health profile' 
      });
    }
  });

// 🔹 Lire tous les profils santé
router.get('/', async (req, res) => {
    try {
        const profiles = await HealthProfile.find().populate('userId');
        res.json(profiles);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération des profils santé' });
        console.log(error)
    }
});

// 🔹 Lire un seul profil santé
router.get('/:id', async (req, res) => {
    try {
        const profile = await HealthProfile.findById(req.params.id).populate('userId');
        if (!profile) return res.status(404).json({ message: 'Profil non trouvé' });
        res.json(profile);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la récupération du profil' });
    }
});

// 🔹 Modifier un profil santé
router.put('/:id', async (req, res) => {
    const { age, gender, weight, height, activityLevel, weightGoal } = req.body;

    try {
        const dailyCalories = calculateCalories({ gender, weight, height, age, activityLevel, weightGoal });

        const updated = await HealthProfile.findByIdAndUpdate(
            req.params.id,
            { age, gender, weight, height, activityLevel, weightGoal, dailyCalories },
            { new: true }
        );

        if (!updated) return res.status(404).json({ message: 'Profil non trouvé pour mise à jour' });

        res.json(updated);
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la mise à jour du profil' });
    }
});

// 🔹 Supprimer un profil santé
router.delete('/:id', async (req, res) => {
    try {
        const deleted = await HealthProfile.findByIdAndDelete(req.params.id);
        if (!deleted) return res.status(404).json({ message: 'Profil non trouvé pour suppression' });
        res.json({ message: 'Profil supprimé avec succès' });
    } catch (error) {
        res.status(500).json({ message: 'Erreur lors de la suppression du profil' });
    }
});

module.exports = router;
