const axios = require('axios');

const analyzeSentiment = async (text) => {
  try {
    const response = await axios.post('http://localhost:5001/analyze', { text });
    return response.data.sentiment;
  } catch (error) {
    console.error('Erreur d’analyse de sentiment:', error.message);
    return 'NEUTRAL'; // Fallback
  }
};

module.exports = { analyzeSentiment };
