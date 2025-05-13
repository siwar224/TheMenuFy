const flaskService = require('../services/flaskChatbotservice');
const { validationResult } = require('express-validator');

exports.processMessage = async (req, res) => {
  // Validation
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    // Transformation si nécessaire
    const payload = {
      message: req.body.message,
      userId: req.user?.id // Si authentification
    };

    // Appel au service Flask
    const chatbotResponse = await flaskService.sendToChatbot(payload);
    
    // Formatage réponse
    res.status(chatbotResponse.status || 200).json({
      ...chatbotResponse,
      metadata: { service: 'flask-chatbot' }
    });

  } catch (error) {
    res.status(500).json({
      error: "Erreur de traitement",
      details: error.message
    });
  }
};