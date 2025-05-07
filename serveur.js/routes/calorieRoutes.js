const express = require('express');
const router = express.Router();
const calculateCalories = require('../utils/CalculateCalories');

router.post('/calculate', (req, res) => {
  try {
    const { gender, weight, height, age, activityLevel, weightGoal } = req.body;
    
    // Validate required fields
    if (!gender || !weight || !height || !age || !activityLevel || !weightGoal) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Perform calculation
    const calories = calculateCalories({ gender, weight, height, age, activityLevel, weightGoal });
    
    res.json({ calories });
  } catch (error) {
    console.error('Calculation error:', error);
    res.status(500).json({ error: 'Calculation failed', details: error.message });
  }
});

module.exports = router;