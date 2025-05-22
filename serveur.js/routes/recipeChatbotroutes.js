const express = require('express');
const router = express.Router();
const controller = require('../controllers/recipeChatbotcontroller');
const { body } = require('express-validator');

// POST /api/chatbot/recipes
router.post('/recipes', 
  [
    body('message').isString().notEmpty().withMessage('Message requis')
  ],
  controller.processMessage
);

module.exports = router;