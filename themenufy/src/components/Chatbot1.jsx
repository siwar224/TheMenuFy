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

export default function Chatbot({ colors }) {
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
    const prepTime = Number(recipe.preparationTime) || 0;
    const cookTime = Number(recipe.cookingTime) || 0;
    const servings = Number(recipe.servings) || 1;
    const difficulty = Number(recipe.difficulty) || 1;

    return (
      <div className="flex flex-wrap gap-2 mt-2 mb-3">
        <span className="flex items-center px-2 py-1 text-xs rounded-full" style={{ 
          backgroundColor: `${colors.light}80`, 
          color: colors.dark 
        }}>
          <ClockIcon className="h-3 w-3 mr-1" />
          {prepTime + cookTime} min
        </span>
        <span className="flex items-center px-2 py-1 text-xs rounded-full" style={{ 
          backgroundColor: `${colors.light}80`, 
          color: colors.dark 
        }}>
          <UserGroupIcon className="h-3 w-3 mr-1" />
          {servings} pers.
        </span>
        <span className="flex items-center px-2 py-1 text-xs rounded-full" style={{ 
          backgroundColor: `${colors.light}80`, 
          color: colors.dark 
        }}>
          <StarIcon className="h-3 w-3 mr-1" />
          {Array.from({length: difficulty}).map((_,i) => '★').join('')}
        </span>
        {recipe.price && (
          <span className="flex items-center px-2 py-1 text-xs rounded-full" style={{ 
            backgroundColor: `${colors.light}80`, 
            color: colors.dark 
          }}>
            €{recipe.price.toFixed(2)}
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="w-96 h-[32rem] bg-white/90 backdrop-blur-md rounded-lg shadow-xl flex flex-col border" style={{ 
          borderColor: colors.light,
          boxShadow: `0 10px 25px -5px ${colors.light}50`
        }}>
          {/* Header avec votre couleur primaire */}
          <div className="p-4 rounded-t-lg flex justify-between items-center" style={{ 
            backgroundColor: colors.primary,
            color: 'white'
          }}>
            <h3 className="font-semibold text-lg">Assistant Culinaire</h3>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 transition"
              aria-label="Fermer le chat"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>

          {/* Messages avec effet blur */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div 
                  className={`max-w-[85%] rounded-xl p-4 ${message.sender === 'user' 
                    ? 'rounded-br-none' 
                    : 'bg-white/70 border rounded-bl-none'}`}
                  style={{
                    backgroundColor: message.sender === 'user' 
                      ? `${colors.primary}20` 
                      : 'rgba(255, 255, 255, 0.7)',
                    borderColor: colors.light,
                    color: message.sender === 'user' ? colors.dark : colors.dark
                  }}
                >
                  {message.recipe && (
                    <>
                      <h3 className="text-lg font-bold" style={{ color: colors.primary }}>
                        {message.recipe.name}
                      </h3>
                      {message.recipe.image && (
                        <img 
                          src={message.recipe.image} 
                          alt={message.recipe.name}
                          className="w-full h-48 object-cover rounded-lg mt-2"
                          style={{ borderColor: colors.light }}
                          onError={(e) => e.target.style.display = 'none'}
                        />
                      )}
                      <p className="text-sm mt-2" style={{ color: colors.dark }}>
                        {message.recipe.description}
                      </p>
                      <RecipeMeta recipe={message.recipe} />
                    </>
                  )}

                  <p className="whitespace-pre-wrap" style={{ color: colors.dark }}>
                    {message.text}
                  </p>

                  {message.steps && (
                    <div className="mt-4">
                      <h4 className="font-semibold mb-2" style={{ color: colors.primary }}>
                        Préparation :
                      </h4>
                      <ol className="space-y-2">
                        {message.steps.map((step, i) => (
                          <li key={i} className="flex">
                            <span 
                              className="h-6 w-6 flex items-center justify-center rounded-full mr-2 flex-shrink-0"
                              style={{ 
                                backgroundColor: `${colors.primary}20`,
                                color: colors.primary
                              }}
                            >
                              {step.stepNumber || i+1}
                            </span>
                            <div>
                              <p className="flex-1" style={{ color: colors.dark }}>
                                {step.description}
                              </p>
                              {step.tips && (
                                <p className="text-xs mt-1 italic" style={{ color: colors.secondary }}>
                                  💡 {step.tips}
                                </p>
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
                <div className="p-3 rounded-lg" style={{ backgroundColor: colors.light }}>
                  <div className="flex space-x-2">
                    {[...Array(3)].map((_, i) => (
                      <div 
                        key={i}
                        className="w-2 h-2 rounded-full animate-bounce"
                        style={{ 
                          backgroundColor: colors.primary,
                          animationDelay: `${i * 100}ms` 
                        }}
                      ></div>
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input area */}
          <div className="p-3 border-t" style={{ 
            borderColor: colors.light,
            backgroundColor: `${colors.light}20`
          }}>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Posez votre question..."
                className="flex-1 p-2 border rounded-lg focus:outline-none"
                style={{
                  borderColor: colors.light,
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  color: colors.dark
                }}
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!inputValue.trim() || isLoading}
                className="p-2 text-white rounded-lg transition flex-shrink-0"
                style={{
                  backgroundColor: colors.primary,
                  opacity: (!inputValue.trim() || isLoading) ? 0.5 : 1
                }}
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
          className="p-4 rounded-full shadow-lg transition hover:scale-105"
          style={{
            backgroundColor: colors.primary,
            color: 'white',
            boxShadow: `0 4px 14px ${colors.primary}50`
          }}
          aria-label="Ouvrir le chat"
        >
          <ChatBubbleOvalLeftIcon className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}

Chatbot.propTypes = {
  colors: PropTypes.shape({
    primary: PropTypes.string.isRequired,
    secondary: PropTypes.string.isRequired,
    light: PropTypes.string.isRequired,
    dark: PropTypes.string.isRequired,
    success: PropTypes.string.isRequired
  }).isRequired
};
Chatbot.defaultProps = {
  colors: {
    primary: '#FF6B6B',   // Couleur primaire (rouge corail)
    secondary: '#4ECDC4', // Couleur secondaire (turquoise)
    light: '#F7FFF7',     // Couleur light (blanc cassé)
    dark: '#292F36',      // Couleur dark (noir bleuté)
    success: '#6BCB77'    // Couleur success (vert)
  }
};Chatbot.defaultProps = {
    colors: {
      primary: '#FF6B6B',   // Couleur primaire (rouge corail)
      secondary: '#4ECDC4', // Couleur secondaire (turquoise)
      light: '#F7FFF7',     // Couleur light (blanc cassé)
      dark: '#292F36',      // Couleur dark (noir bleuté)
      success: '#6BCB77'    // Couleur success (vert)
    }
  };