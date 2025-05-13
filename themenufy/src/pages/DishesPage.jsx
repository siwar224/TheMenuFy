import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { Link } from "react-router-dom";
import { FunnelIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import PageLayout from "../components/PageLayout";

const DishesPage = () => {
  const [dishes, setDishes] = useState([]);
  const [filteredDishes, setFilteredDishes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchDishes = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/dishes");
      const dishesData = response.data;
      setDishes(dishesData);
      setFilteredDishes(dishesData);
      
      const uniqueCategories = [...new Set(dishesData.map(dish => dish.category))];
      setCategories(["all", ...uniqueCategories]);
      
      setLoading(false);
    } catch (error) {
      console.error("Error fetching dishes:", error);
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchDishes();
  }, []);

  useEffect(() => {
    let result = [...dishes];
    
    if (selectedCategory !== "all") {
      result = result.filter(dish => dish.category === selectedCategory);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(dish => 
        dish.name.toLowerCase().includes(term) || 
        dish.description.toLowerCase().includes(term)
      );
    }
    
    setFilteredDishes(result);
  }, [selectedCategory, searchTerm, dishes]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fr-FR', { 
      style: 'currency', 
      currency: 'EUR' 
    }).format(price);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { 
        type: "spring",
        stiffness: 100
      }
    }
  };

  return (
    <PageLayout title="Notre Plats">
      <div className="min-h-screen p-4 sm:p-6">
        {/* Search Bar */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-8"
        >          
          <div className="flex justify-center mb-6">
            <motion.div 
              className="relative w-full max-w-md"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <MagnifyingGlassIcon className="h-5 w-5 text-white/70" />
              </div>
              <input
                type="text"
                placeholder="Rechercher un plat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-white/20 rounded-full bg-white/10 backdrop-blur-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition duration-300 text-white"
              />
            </motion.div>
          </div>
        </motion.div>

        {/* Categories */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 mt-6">
          {categories.map((category) => (
            <motion.button
              key={category}
              onClick={() => setSelectedCategory(category)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`py-2 px-4 rounded-full transition-all ${
                selectedCategory === category
                  ? "bg-[#FF6B6B] text-white font-semibold"
                  : "bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </motion.button>
          ))}
        </div>

        {/* Dishes Grid */}
        {loading ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-center items-center h-64"
          >
            <motion.div 
              className="h-12 w-12 rounded-full border-t-2 border-b-2 border-[#FF6B6B]"
              animate={{ rotate: 360 }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
            />
          </motion.div>
        ) : filteredDishes.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 text-white"
          >
            <h3 className="text-xl">Aucun plat trouvé</h3>
            <p className="text-white/70 mt-2">Essayez de modifier vos critères de recherche</p>
          </motion.div>
        ) : (
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            layout
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12"
          >
            <AnimatePresence>
              {filteredDishes.map((dish) => (
                <motion.div
                  key={dish._id}
                  layout
                  variants={itemVariants}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.3 } }}
                  whileHover={{ y: -5, transition: { duration: 0.3 } }}
                  className="bg-white/10 rounded-xl overflow-hidden shadow-lg backdrop-blur-md hover:bg-white/20 transition-all text-white flex flex-col"
                >
                  <div className="overflow-hidden">
                    <motion.img
                      src={dish.image || "/images/dishes/default.jpg"}
                      alt={dish.name}
                      className="w-full h-64 object-cover transition-transform duration-500 hover:scale-110"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      onError={(e) => {
                        e.currentTarget.src = "/images/dishes/default.jpg";
                      }}
                    />
                  </div>

                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold">{dish.name}</h2>
                      <p className="text-white/70">{dish.category}</p>
                      <p className="text-xl font-bold text-[#FA8072]">{formatPrice(dish.basePrice)}</p>
                      
                      {dish.description && (
                        <p className="text-white/80 text-sm mt-2 line-clamp-2">
                          {dish.description}
                        </p>
                      )}
                    </div>
                    
                    <Link
                      to={`/eventCustomization`}
                      className="mt-4 bg-[#FF6B6B] bg-[#FF6B6B] text-white font-semibold py-2 px-4 rounded-full transition-all flex items-center justify-center"
                    >
Commande événementielle                  </Link>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </PageLayout>
  );
};

export default DishesPage;