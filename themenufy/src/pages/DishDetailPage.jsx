import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import PageLayout from "../components/PageLayout";
import Button from "../components/button";
import axios from "axios";
import {
  ArrowLeftIcon,
  ShoppingCartIcon,
  HeartIcon,
  ClockIcon,
  UserGroupIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
  MinusCircleIcon,
  PlusCircleIcon
} from '@heroicons/react/24/outline';

const DishDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [dish, setDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});
  const [totalPrice, setTotalPrice] = useState(0);

  useEffect(() => {
    const fetchDish = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/dishes/${id}`);
        setDish(response.data);
        
        // Initialize selected options
        const initialOptions = {};
        if (response.data.customizationOptions) {
          response.data.customizationOptions.forEach(option => {
            if (option.options && option.options.length > 0) {
              initialOptions[option.name] = option.options[0].name;
            }
          });
        }
        setSelectedOptions(initialOptions);
        
        setLoading(false);
      } catch (error) {
        console.error("Error fetching dish:", error);
        setError("Échec du chargement du plat. Veuillez réessayer.");
        setLoading(false);
      }
    };

    if (id) {
      fetchDish();
    }
  }, [id]);

  useEffect(() => {
    if (dish) {
      let price = dish.basePrice;
      
      // Add price of selected options
      Object.entries(selectedOptions).forEach(([optionName, selectedValue]) => {
        const optionGroup = dish.customizationOptions.find(opt => opt.name === optionName);
        if (optionGroup) {
          const option = optionGroup.options.find(opt => opt.name === selectedValue);
          if (option) {
            price += option.price || 0;
          }
        }
      });
      
      // Multiply by quantity
      price *= quantity;
      
      setTotalPrice(price);
    }
  }, [dish, selectedOptions, quantity]);

  const handleOptionChange = (optionName, value) => {
    setSelectedOptions(prev => ({
      ...prev,
      [optionName]: value
    }));
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const increaseQuantity = () => {
    setQuantity(quantity + 1);
  };

  const addToCart = () => {
    // Logic to add item to cart would go here
    alert(`Added ${quantity} ${dish.name} to cart with selected options!`);
  };

  const goBack = () => {
    navigate(-1);
  };

  // Function to format price
  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-400"></div>
        </div>
      </PageLayout>
    );
  }

  if (error || !dish) {
    return (
      <PageLayout>
        <div className="flex flex-col items-center justify-center h-screen">
          <ExclamationCircleIcon className="w-16 h-16 text-red-500 mb-4" />
          <h1 className="text-2xl font-bold text-white mb-2">Erreur</h1>
          <p className="text-gray-400">{error || "Plat non trouvé"}</p>
          <Button
            onClick={goBack}
            className="mt-8 px-6 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full"
          >
            Retourner aux plats
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back button */}
        <Button
          onClick={goBack}
          className="mb-8 flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-full"
        >
          <ArrowLeftIcon className="w-4 h-4" />
          <span>Retour</span>
        </Button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image section */}
          <motion.div 
            className="relative rounded-2xl overflow-hidden shadow-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="aspect-[4/3] relative">
              <img 
                src={dish.image || "/images/dishes/default.jpg"} 
                alt={dish.name} 
                className="absolute inset-0 w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.src = "/images/dishes/default.jpg";
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none" />
            </div>

            {/* Category badge */}
            <div className="absolute top-4 left-4">
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-sm font-medium">
                {dish.category}
              </span>
            </div>

            {/* Recommended events badges */}
            {dish.recommendedForEvents && dish.recommendedForEvents.length > 0 && (
              <div className="absolute top-4 right-4 flex flex-col gap-2">
                {dish.recommendedForEvents.map((event) => (
                  <span 
                    key={event} 
                    className="px-3 py-1 rounded-full bg-red-500/20 backdrop-blur-md text-white text-sm font-medium"
                  >
                    {event}
                  </span>
                ))}
              </div>
            )}
          </motion.div>

          {/* Details section */}
          <motion.div
            className="space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">{dish.name}</h1>
              <p className="text-xl text-red-400 font-bold">
                À partir de {formatPrice(dish.basePrice)}
              </p>
            </div>

            <div className="border-t border-white/10 pt-6">
              <h2 className="text-xl font-semibold text-white mb-3">Description</h2>
              <p className="text-gray-300">{dish.description}</p>
            </div>

            {/* Allergens section */}
            {dish.allergens && dish.allergens.length > 0 && (
              <div className="border-t border-white/10 pt-6">
                <h2 className="text-xl font-semibold text-white mb-3">Allergènes</h2>
                <div className="flex flex-wrap gap-2">
                  {dish.allergens.map((allergen) => (
                    <span 
                      key={allergen} 
                      className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 text-sm border border-orange-500/20"
                    >
                      {allergen}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Customization options */}
            {dish.customizationOptions && dish.customizationOptions.length > 0 && (
              <div className="border-t border-white/10 pt-6">
                <h2 className="text-xl font-semibold text-white mb-3">Options de personnalisation</h2>
                <div className="space-y-4">
                  {dish.customizationOptions.map((optionGroup) => (
                    <div key={optionGroup.name} className="bg-white/5 p-4 rounded-lg">
                      <h3 className="font-medium text-white mb-2">{optionGroup.name}</h3>
                      <div className="grid grid-cols-2 gap-2">
                        {optionGroup.options && optionGroup.options.map((option) => (
                          <label 
                            key={option.name} 
                            className={`flex items-center justify-between p-3 rounded-lg cursor-pointer ${
                              selectedOptions[optionGroup.name] === option.name
                                ? "bg-red-500/20 border border-red-500/50"
                                : "bg-white/5 border border-white/10 hover:bg-white/10"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`w-4 h-4 rounded-full flex items-center justify-center ${
                                selectedOptions[optionGroup.name] === option.name
                                  ? "bg-red-500"
                                  : "bg-white/20"
                              }`}>
                                {selectedOptions[optionGroup.name] === option.name && (
                                  <div className="w-2 h-2 rounded-full bg-white" />
                                )}
                              </div>
                              <span className="text-white">{option.name}</span>
                            </div>
                            <input
                              type="radio"
                              name={optionGroup.name}
                              value={option.name}
                              checked={selectedOptions[optionGroup.name] === option.name}
                              onChange={() => handleOptionChange(optionGroup.name, option.name)}
                              className="sr-only"
                            />
                            {option.price > 0 && (
                              <span className="text-red-400 font-medium">+{formatPrice(option.price)}</span>
                            )}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity and order section */}
            <div className="border-t border-white/10 pt-6">
              <h2 className="text-xl font-semibold text-white mb-3">Quantité</h2>
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-white/10 rounded-full">
                  <button
                    onClick={decreaseQuantity}
                    className="px-4 py-2 text-white hover:text-red-400 transition-colors"
                  >
                    <MinusCircleIcon className="w-5 h-5" />
                  </button>
                  <span className="px-4 font-medium text-white">{quantity}</span>
                  <button
                    onClick={increaseQuantity}
                    className="px-4 py-2 text-white hover:text-red-400 transition-colors"
                  >
                    <PlusCircleIcon className="w-5 h-5" />
                  </button>
                </div>
                <span className="text-xl font-bold text-white">
                  Total: <span className="text-red-400">{formatPrice(totalPrice)}</span>
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mt-8">
              <Button
                onClick={addToCart}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-red-500 hover:bg-red-600 text-white rounded-full font-medium"
              >
                <ShoppingCartIcon className="w-5 h-5" />
                <span>Ajouter au panier</span>
              </Button>
              <Button
                onClick={() => {}}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-transparent hover:bg-white/5 text-white rounded-full font-medium border border-white/10"
              >
                <HeartIcon className="w-5 h-5" />
                <span>Ajouter aux favoris</span>
              </Button>
            </div>

            {/* Additional info */}
            <div className="border-t border-white/10 pt-6 mt-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-gray-300">
                  <ClockIcon className="w-5 h-5 text-red-400" />
                  <span>Temps de préparation: {dish.preparationTime || "30 min"}</span>
                </div>
                <div className="flex items-center gap-3 text-gray-300">
                  <UserGroupIcon className="w-5 h-5 text-red-400" />
                  <span>Portions: {dish.servings || "2"}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </PageLayout>
  );
};

export default DishDetailPage;