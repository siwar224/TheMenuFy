import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const Chatbot = ({ apiKey }) => {
  // États
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      sender: 'bot', 
      text: 'Bonjour! Je suis votre assistant culinaire. Comment puis-je vous aider aujourd\'hui?',
      type: 'text'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Styles memoizés
  const styles = useMemo(() => ({
    primary: '#FF6B6B',
    secondary: '#4ECDC4',
    dark: '#292F36',
    light: '#F7FFF7',
    get gradient() {
      return `linear-gradient(135deg, ${this.primary} 0%, ${this.secondary} 100%)`;
    }
  }), []);

  // Config Axios
  const apiClient = useMemo(() => axios.create({
    baseURL: 'https://api.spoonacular.com',
    params: { apiKey },
    timeout: 10000,
  }), [apiKey]);

  // Faire défiler vers le bas
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, []);

  // Effet pour le défilement
  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Générateur d'idées de menu
  const generateMealIdeas = useCallback((recipe) => {
    const cuisineTypes = {
      italienne: { entree: "Bruschetta", dessert: "Tiramisu", boisson: "Chianti" },
      asiatique: { entree: "Rouleaux", dessert: "Bananes", boisson: "Thé jasmin" },
      default: { entree: "Salade", dessert: "Fromage", boisson: "Eau pétillante" }
    };

    const detectCuisine = (title) => {
      if (/pasta|lasagne|risotto/i.test(title)) return 'italienne';
      if (/sushi|curry|noodles/i.test(title)) return 'asiatique';
      return 'default';
    };

    return cuisineTypes[detectCuisine(recipe.title)] || cuisineTypes.default;
  }, []);

  // Gestion de l'envoi de message
  const handleSendMessage = useCallback(async (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Ajout du message utilisateur
    setMessages(prev => [...prev, { 
      sender: 'user', 
      text: inputValue, 
      type: 'text' 
    }]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Gestion des commandes spéciales
      if (/menu|idée|suggestion/i.test(inputValue)) {
        const randomRecipes = await apiClient.get('/recipes/random', { params: { number: 1 } });
        const recipe = randomRecipes.data.recipes[0];
        const mealIdea = generateMealIdeas(recipe);
        
        setMessages(prev => [...prev, {
          sender: 'bot',
          type: 'mealPlan',
          data: {
            mainCourse: recipe.title,
            ...mealIdea,
            tip: "Accompagnez avec du pain frais pour un repas complet"
          }
        }]);
        return;
      }

      // Recherche de recettes
      let recipes = [];
      const searchMethods = [
        () => apiClient.get('/recipes/complexSearch', { params: { query: inputValue, addRecipeInformation: true } }),
        () => apiClient.get('/recipes/findByIngredients', { params: { ingredients: inputValue } })
      ];

      for (const method of searchMethods) {
        try {
          const response = await method();
          const results = response.data.results || response.data;
          
          if (results.length) {
            // Récupération des détails si nécessaire
            const needDetails = !results[0].readyInMinutes;
            if (needDetails) {
              const details = await Promise.all(
                results.slice(0, 3).map(r => 
                  apiClient.get(`/recipes/${r.id}/information`)
                )
              );
              recipes = details.map(d => d.data);
            } else {
              recipes = results;
            }
            break;
          }
        } catch (error) {
          console.warn("Échec de la méthode de recherche:", error);
        }
      }

      // Affichage des résultats
      if (recipes.length) {
        const recipeMessages = recipes.map(recipe => ({
          sender: 'bot',
          type: 'recipe',
          data: {
            ...recipe,
            image: recipe.image || `https://spoonacular.com/recipeImages/${recipe.id}-312x231.jpg`,
            mealIdea: generateMealIdeas(recipe)
          }
        }));
        setMessages(prev => [...prev, ...recipeMessages]);
      } else {
        // Fallback aux recettes aléatoires
        const randomResponse = await apiClient.get('/recipes/random', { params: { number: 2 } });
        setMessages(prev => [
          ...prev,
          { sender: 'bot', text: 'Voici quelques suggestions:', type: 'text' },
          ...randomResponse.data.recipes.map(recipe => ({
            sender: 'bot',
            type: 'recipe',
            data: {
              ...recipe,
              mealIdea: generateMealIdeas(recipe)
            }
          }))
        ]);
      }
    } catch (error) {
      console.error("Erreur API:", error);
      setMessages(prev => [...prev, {
        sender: 'bot',
        text: 'Désolé, service temporairement indisponible. Essayez plus tard.',
        type: 'text'
      }]);
    } finally {
      setIsLoading(false);
    }
  }, [apiClient, generateMealIdeas, inputValue]);

  // Composant de message
  const MessageComponent = useCallback(({ message }) => {
    switch (message.type) {
      case 'text':
        return (
          <div className={`max-w-xs p-3 rounded-lg ${message.sender === 'user' 
            ? 'bg-blue-500 text-white rounded-br-none' 
            : 'bg-gray-200 text-gray-800 rounded-bl-none'}`}>
            {message.text}
          </div>
        );
      
      case 'recipe':
        return (
          <div className="w-full bg-white rounded-lg shadow p-3 border border-gray-200">
            <img src={message.data.image} alt={message.data.title} 
                 className="w-full h-32 object-cover rounded-md mb-2" />
            <h4 className="font-bold text-sm mb-1">{message.data.title}</h4>
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>⏱️ {message.data.readyInMinutes} min</span>
              <span>🍽️ {message.data.servings} pers.</span>
            </div>
            
            <div className="mt-2 p-2 bg-gray-50 rounded-md">
              <p className="text-xs font-semibold mb-1">Menu suggéré:</p>
              <ul className="text-xs space-y-1">
                <li>🥗 {message.data.mealIdea.entree}</li>
                <li>🍷 {message.data.mealIdea.boisson}</li>
                <li>🍰 {message.data.mealIdea.dessert}</li>
              </ul>
            </div>

            <a href={`https://spoonacular.com/recipes/${message.data.title.replace(/\s+/g, '-')}-${message.data.id}`}
               target="_blank" rel="noopener noreferrer"
               className="block mt-2 text-center text-xs font-medium py-1 px-2 rounded"
               style={{ backgroundColor: styles.primary, color: styles.light }}>
              Voir la recette complète
            </a>
          </div>
        );
      
      case 'mealPlan':
        return (
          <div className="w-full bg-white rounded-lg shadow p-3 border border-gray-200">
            <h4 className="font-bold text-sm mb-2">Idée de menu</h4>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">Plat principal:</span> {message.data.mainCourse}</p>
              <p><span className="font-semibold">Entrée:</span> {message.data.entree}</p>
              <p><span className="font-semibold">Dessert:</span> {message.data.dessert}</p>
              <p><span className="font-semibold">Boisson:</span> {message.data.boisson}</p>
              <p className="italic text-xs mt-2">💡 {message.data.tip}</p>
            </div>
          </div>
        );
      
      default:
        return null;
    }
  }, [styles.primary, styles.light]);

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {/* Bouton flottant */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className={`p-4 rounded-full shadow-lg ${isOpen ? 'hidden' : 'block'}`}
        style={{ background: styles.gradient, color: styles.light }}
        aria-label="Ouvrir le chatbot"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </motion.button>

      {/* Fenêtre de chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="w-80 h-96 bg-white rounded-xl shadow-xl flex flex-col overflow-hidden"
            style={{ border: `2px solid ${styles.primary}` }}
          >
            {/* En-tête */}
            <div className="p-4 flex justify-between items-center" 
                 style={{ background: styles.gradient, color: styles.light }}>
              <h3 className="font-bold text-lg">Assistant Culinaire</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 rounded-full hover:bg-white/20">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Zone de messages */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
              {messages.map((message, index) => (
                <div key={index} className={`mb-4 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <MessageComponent message={message} />
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="bg-gray-200 text-gray-800 p-3 rounded-lg rounded-bl-none">
                    <div className="flex space-x-2">
                      {[0, 0.2, 0.4].map(delay => (
                        <div key={delay} className="w-2 h-2 rounded-full bg-gray-500" 
                             style={{ animation: `bounce 1s infinite ${delay}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>

            {/* Champ de saisie */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-200 bg-white">
              <div className="flex">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ex: Recette végétarienne, Idée menu..."
                  className="flex-1 p-2 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2"
                  style={{ focusRingColor: styles.primary }}
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  className="p-2 rounded-r-lg disabled:opacity-50"
                  style={{ background: styles.gradient, color: styles.light }}
                  disabled={isLoading || !inputValue.trim()}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {['Végétarien', 'Rapide', 'Italien'].map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setInputValue(tag)}
                    className="text-xs px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(Chatbot);