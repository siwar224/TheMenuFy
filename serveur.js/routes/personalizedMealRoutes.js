const express = require('express');
const router = express.Router();
const { createPersonalizedMeal } = require('../controllers/personalizedMealController');

router.post('/', createPersonalizedMeal);

module.exports = router;
