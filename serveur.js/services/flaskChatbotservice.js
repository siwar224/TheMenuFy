const axios = require('axios');
const logger = console;
class FlaskChatbotService {
  constructor() {
    this.instance = axios.create({
      baseURL: process.env.FLASK_CHATBOT_URL,
      timeout: 5000,
      headers: {
        'Internal-Service-Auth': process.env.INTERNAL_API_KEY
      }
    });
  }

  async sendToChatbot(payload) {
    try {
      const response = await this.instance.post('/chat', payload);
      return response.data;
    } catch (error) {
      logger.error('Flask chatbot error:', {
        url: error.config?.url,
        status: error.response?.status,
        message: error.message
      });
      
      return {
        reply: "Le service de recettes est temporairement indisponible",
        status: 503
      };
    }
  }
}

module.exports = new FlaskChatbotService();