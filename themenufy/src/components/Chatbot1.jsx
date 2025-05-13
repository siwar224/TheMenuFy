import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import { 
  PaperAirplaneIcon, 
  ChatBubbleOvalLeftIcon, 
  XMarkIcon,
  ClockIcon,
  UserGroupIcon,
  StarIcon
} from '@heroicons/react/24/outline';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { 
      text: "Bonjour ! Je suis votre assistant culinaire. Posez-moi vos questions sur nos recettes.", 
      sender: 'bot' 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const formatRecipeData = (apiResponse) => {
    if (!apiResponse.recipe) {
      return {
        text: apiResponse.reply || "Voici les informations demandées",
        sender: 'bot'
      };
    }

    const recipeData = apiResponse.recipe;
    const stepsData = apiResponse.content?.steps || [];
    const metadata = recipeData.metadata || {};

    return {
      text: recipeData.description || "Voici les informations demandées",
      sender: 'bot',
      recipe: {
        name: recipeData.name,
        description: recipeData.description,
        image: recipeData.image,
        preparationTime: metadata.preparationTime || 0,
        cookingTime: metadata.cookingTime || 0,
        servings: metadata.servings || 1,
        difficulty: metadata.difficulty || 1,
        price: metadata.price
      },
      steps: stepsData.map(step => ({
        description: step.description,
        tips: step.tips,
        stepNumber: step.step
      }))
    };
  };

  const handleSend = async () => {
    if (!inputValue.trim() || isLoading) return;
  
    // Ajouter le message utilisateur
    const userMessage = { text: inputValue, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
  
    try {
      const response = await fetch('http://localhost:5000/api/chatbot/recipes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: inputValue })
      });

      const data = await response.json();
      const botMessage = formatRecipeData(data);
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Erreur:", error);
      setMessages(prev => [...prev, { 
        text: "Désolé, service indisponible. Veuillez réessayer plus tard.", 
        sender: 'bot' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const RecipeMeta = ({ recipe }) => {
    // Conversion des valeurs avec fallback
    const prepTime = Number(recipe.preparationTime) || 0;
    const cookTime = Number(recipe.cookingTime) || 0;
    const servings = Number(recipe.servings) || 1;
    const difficulty = Number(recipe.difficulty) || 1;

    return (
      <div className="flex flex-wrap gap-2 mt-2 mb-3">
        <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
          <ClockIcon className="h-3 w-3 mr-1" />
          {prepTime + cookTime} min
        </span>
        <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
          <UserGroupIcon className="h-3 w-3 mr-1" />
          {servings} pers.
        </span>
        <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
          <StarIcon className="h-3 w-3 mr-1" />
          {Array.from({length: difficulty}).map((_,i) => '★').join('')}
        </span>
        {recipe.price && (
          <span className="flex items-center px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
            €{recipe.price.toFixed(2)}
          </span>
        )}
      </div>
    );
  };

  RecipeMeta.propTypes = {
    recipe: PropTypes.shape({
      preparationTime: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      cookingTime: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      servings: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      difficulty: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      price: PropTypes.number,
      name: PropTypes.string,
      description: PropTypes.string,
      image: PropTypes.string,
    }).isRequired
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="w-96 h-[32rem] bg-white rounded-lg shadow-xl flex flex-col border border-gray-200">
          {/* Header */}
          <div className="bg-indigo-600 text-white p-4 rounded-t-lg flex justify-between items-center">
            <h3 className="font-semibold text-lg">Assistant Culinaire</h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-indigo-700 transition"
              aria-label="Fermer le chat"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl p-4 ${message.sender === 'user' 
                  ? 'bg-indigo-100 text-indigo-900 rounded-br-none' 
                  : 'bg-white border border-gray-200 rounded-bl-none shadow-sm'}`}
                >
                  {/* Affichage de la recette */}
                  {message.recipe && (
                    <>
                      <h3 className="text-lg font-bold text-gray-900">{message.recipe.name}</h3>
                      {message.recipe.image && (
                        <img 
                          src={message.recipe.image} 
                          alt={message.recipe.name}
                          className="w-full h-48 object-cover rounded-lg mt-2"
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      )}
                      <p className="text-gray-600 text-sm mt-2">{message.recipe.description}</p>
                      <RecipeMeta recipe={message.recipe} />
                    </>
                  )}

                  <p className="whitespace-pre-wrap">{message.text}</p>

                  {/* Étapes */}
                  {message.steps && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-gray-900 mb-2">Préparation :</h4>
                      <ol className="space-y-2">
                        {message.steps.map((step, i) => (
                          <li key={i} className="flex">
                            <span className="bg-indigo-100 text-indigo-800 h-6 w-6 flex items-center justify-center rounded-full mr-2 flex-shrink-0">
                              {step.stepNumber || i+1}
                            </span>
                            <div>
                              <p className="flex-1">{step.description}</p>
                              {step.tips && (
                                <p className="text-xs text-gray-500 mt-1 italic">💡 {step.tips}</p>
                              )}
                            </div>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 p-3 rounded-lg">
                  <div className="flex space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Posez votre question..."
                className="flex-1 p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-indigo-300 transition flex-shrink-0"
                aria-label="Envoyer le message"
              >
                <PaperAirplaneIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="p-4 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition animate-bounce"
          aria-label="Ouvrir le chat"
        >
          <ChatBubbleOvalLeftIcon className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}