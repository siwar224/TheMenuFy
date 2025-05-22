import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import PageLayout from '../components/PageLayout';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import AddReviewForm from '../components/AddReviewForm';
import HybridChatbot from '../components/Chatbot';

const MealKitsPage = () => {
  // Color palette
  const colors = {
    primary: '#FF6B6B',       // Coral red
    secondary: '#4ECDC4',     // Teal
    accent: '#FFE66D',        // Yellow
    dark: '#292F36',          // Dark slate
    light: '#F7FFF7',         // Off-white
    background: '#F7F9FC',    // Light background
    warning: '#FF9F1C',       // Orange
    success: '#2EC4B6'        // Green-teal
  };

  const location = useLocation();
  const [mealKits, setMealKits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedKit, setSelectedKit] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilters, setSelectedFilters] = useState([]);
  const [sortOption, setSortOption] = useState('');
  const [calorieFilter, setCalorieFilter] = useState(null);
  const containerRef = useRef(null);
  const modalRef = useRef(null);
  const scrollPosition = useRef(0);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.calorieFilter) {
      setCalorieFilter(location.state.calorieFilter);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchMealKits = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/mealkits');
        setMealKits(response.data);
        const uniqueCategories = [...new Set(response.data.map(kit => kit.category))];
        setCategories(uniqueCategories);
      } catch (error) {
        console.error('Error fetching meal kits:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMealKits();
  }, []);

  const handleShowDetails = (kit) => {
    scrollPosition.current = window.scrollY;
    setSelectedKit(kit);
  };

  const handleCloseModal = () => {
    setSelectedKit(null);
    setTimeout(() => {
      window.scrollTo(0, scrollPosition.current);
    }, 100);
  };

  const toggleFilter = (filter) => {
    setSelectedFilters((prev) =>
      prev.includes(filter) ? prev.filter((f) => f !== filter) : [...prev, filter]
    );
  };

  const clearCalorieFilter = () => {
    setCalorieFilter(null);
  };

  const sortMealKits = (kits) => {
    if (sortOption === 'price') {
      return [...kits].sort((a, b) => a.price - b.price);
    } else if (sortOption === 'difficulty') {
      return [...kits].sort((a, b) => a.difficulty - b.difficulty);
    } else {
      return kits;
    }
  };

  const filteredMealKits = sortMealKits(
    mealKits.filter((kit) => {
      const matchesSearch = kit.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilters = selectedFilters.length === 0 || selectedFilters.includes(kit.category);
      const matchesCalories = !calorieFilter || 
        (kit.caloriesPerServing * kit.baseServings >= calorieFilter.min && 
         kit.caloriesPerServing * kit.baseServings <= calorieFilter.max);
      
      return matchesSearch && matchesFilters && matchesCalories;
    })
  );

  if (loading) {
    return (
      <PageLayout title="Loading...">
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="animate-pulse flex flex-col items-center">
            <div
              className="h-12 w-12 rounded-full mb-4"
              style={{ backgroundColor: colors.primary }}
            ></div>
            <div className="text-gray-700">Loading meal kits...</div>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout title="Our Meal Kits Catalog 🍽️">
      <div className="relative">
        {/* Contenu principal */}
        <div className="mb-6 p-6 rounded-xl shadow-xl backdrop-blur-md bg-white/5 transition-all hover:shadow-2xl">
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <label className="block mb-2 font-medium text-gray-300">
                Search
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for a meal kit..."
                  className="w-full p-3 pl-12 rounded-lg border border-transparent bg-white/5 hover:bg-white/10 text-white placeholder-gray-300 focus:ring-2 focus:ring-white focus:outline-none transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <svg
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
              </div>
            </div>

            <div>
              <label className="block mb-2 font-medium text-gray-300">
                Filters
              </label>
              <div className="flex flex-wrap gap-3">
                {categories.map((filter) => (
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    key={filter}
                    onClick={() => toggleFilter(filter)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ease-in-out transform ${
                      selectedFilters.includes(filter)
                        ? 'text-white shadow-md bg-gradient-to-r from-primary-500 to-primary-700'
                        : 'text-gray-700 border border-gray-300 hover:bg-gray-100'
                    }`}
                    style={{
                      backgroundColor: selectedFilters.includes(filter)
                        ? colors.primary
                        : 'transparent',
                      color: selectedFilters.includes(filter) ? 'white' : 'inherit',
                    }}
                  >
                    {filter}
                  </motion.button>
                ))}
              </div>
            </div>

            <div>
              <label className="block mb-2 font-medium text-gray-300">
                Sort by
              </label>
              <div className="relative">
                <select
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                  className="w-full p-3 rounded-lg border border-transparent bg-white/10 hover:bg-white/20 text-white placeholder-gray-300 focus:ring-2 focus:ring-white focus:outline-none transition-all"
                >
                  <option className="text-black" value="">-- None --</option>
                  <option className="text-black" value="price">Price (low to high)</option>
                  <option className="text-black" value="difficulty">Difficulty (low to high)</option>
                </select>
              </div>
            </div>
          </div>

          {calorieFilter && (
            <div className="mt-4 p-3 bg-gradient-to-r from-[#FA8072]/20 to-[#FFA07A]/20 rounded-lg">
              <div className="flex justify-between items-center">
                <div>
                  <span className="font-medium text-white">Calorie Range: </span>
                  <span className="text-white">
                    {calorieFilter.min}-{calorieFilter.max} kcal (Recommended: {calorieFilter.recommended} kcal)
                  </span>
                </div>
                <button 
                  onClick={clearCalorieFilter}
                  className="text-white hover:text-[#FFE66D]"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 md:p-8" ref={containerRef}>
          {filteredMealKits.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredMealKits.map((kit) => (
                <motion.div
                  key={kit._id}
                  whileHover={{ y: -5 }}
                  className="relative flex flex-col rounded-xl shadow-md overflow-hidden transition-all cursor-pointer backdrop-blur-md bg-white/5"
                  onClick={() => handleShowDetails(kit)}
                >
                  {kit.images && kit.images.length > 0 && (
                    <div className="h-48 w-full overflow-hidden">
                      <img
                        src={kit.images[0]}
                        alt={kit.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    </div>
                  )}

                  <div className="p-4 flex flex-col flex-grow">
                    <div className="flex-grow">
                      <h2 className="text-xl font-bold mb-2 text-white">
                        {kit.name}{kit.overallSentimentScore >= 0.5 && (
                          <span className="bg-green-600 text-white text-xs px-2 py-1 rounded-full ml-2">
                            Recommended
                          </span>
                        )}
                      </h2>
                      <p className="text-sm text-gray-300 line-clamp-2 mb-4">
                        {kit.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-3">
                      <span
                        className="px-2 py-1 rounded-full text-xs"
                        style={{
                          backgroundColor: `${colors.primary}20`,
                          color: colors.primary
                        }}
                      >
                        {kit.category}
                      </span>
                      <span
                        className="px-2 py-1 rounded-full text-xs"
                        style={{
                          backgroundColor: `${colors.secondary}20`,
                          color: colors.secondary
                        }}
                      >
                        Difficulty: {kit.difficulty}/5
                      </span>
                    </div>

                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-yellow-400 font-semibold">
                        {kit.overallSentimentScore.toFixed(1)} / 1.0
                      </span>
                      <div className="flex">
                        {Array.from({ length: 5 }, (_, i) => (
                          <span key={i} className={`text-yellow-400 ${i < Math.round(kit.overallSentimentScore * 5) ? "" : "opacity-20"}`}>★</span>
                        ))}
                      </div>
                    </div>

                    <div className="text-xs text-gray-400 mt-1">
                      {kit.positiveReviewCount} positive, {kit.neutralReviewCount} neutral, {kit.negativeReviewCount} negative
                    </div>

                    <div className="flex justify-between items-center mt-auto">
                      <span className="text-lg font-bold text-white">
                        {kit.price.toFixed(2)} €
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-300">
                          {kit.baseServings} servings
                        </span>
                        <span className="text-sm text-[#FFE66D]">
                          {kit.caloriesPerServing * kit.baseServings} kcal
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center rounded-xl backdrop-blur-md bg-white/10">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-lg font-medium text-white">
                No meal kits found
              </h3>
              <p className="mt-1 text-gray-300">
                Try adjusting your search criteria
              </p>
            </div>
          )}
        </div>

        {/* Chatbot intégré avec position sticky */}
        <div className="sticky bottom-8 z-40 flex justify-end pr-8">
          <HybridChatbot 
            apiKey="aa1bd627dfea45689cc87112880da811" 
            mealKits={mealKits}
          />
        </div>

        <AnimatePresence>
          {selectedKit && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
                onClick={handleCloseModal}
                aria-hidden="true"
              />

              <div
                className="fixed z-50 pointer-events-none w-full flex justify-center"
                style={{ top: `${scrollPosition.current}px` }}
              >
                <motion.div
                  ref={modalRef}
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  className="pointer-events-auto bg-white rounded-xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col lg:flex-row"
                  onClick={(e) => e.stopPropagation()}
                >
                  {selectedKit.images && selectedKit.images.length > 0 && (
                    <div className="lg:w-1/2 w-full h-64 lg:h-auto overflow-hidden relative">
                      <img
                        src={selectedKit.images[0]}
                        alt={selectedKit.name}
                        className="w-full h-full object-cover"
                      />
                      <button
                        className="absolute top-4 right-4 p-2 rounded-full bg-white/70 hover:bg-white transition-all z-10"
                        onClick={handleCloseModal}
                        aria-label="Close"
                      >
                        <svg className="h-6 w-6 text-gray-800" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <div className="lg:w-1/2 w-full p-6 flex flex-col gap-4">
                    <div>
                      <h2 className="text-2xl font-bold mb-2" style={{ color: colors.primary }}>
                        {selectedKit.name}
                      </h2>
                      <p className="text-gray-600">{selectedKit.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-4">
                      {[
                        {
                          icon: (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          ),
                          label: "Total time",
                          value: `${selectedKit.preparationTime + selectedKit.cookingTime} min`,
                          color: colors.primary,
                        },
                        {
                          icon: (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0..." />
                          ),
                          label: "Difficulty",
                          value: `${selectedKit.difficulty}/5`,
                          color: colors.secondary,
                        },
                        {
                          icon: (
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857..." />
                          ),
                          label: "Servings",
                          value: selectedKit.baseServings,
                          color: colors.success,
                        },
                      ].map((item, index) => (
                        <div className="flex items-center" key={index}>
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center mr-2"
                            style={{ backgroundColor: `${item.color}20` }}
                          >
                            <svg className="h-5 w-5" style={{ color: item.color }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              {item.icon}
                            </svg>
                          </div>
                          <div>
                            <div className="text-xs text-gray-500">{item.label}</div>
                            <div className="font-medium">{item.value}</div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      className="p-4 rounded-lg flex justify-between items-center"
                      style={{ backgroundColor: colors.light }}
                    >
                      <div>
                        <div className="text-sm text-gray-500">Total price</div>
                        <div className="text-2xl font-bold" style={{ color: colors.primary }}>
                          {selectedKit.price.toFixed(2)} €
                        </div>
                      </div>
                      <button
                        onClick={() => navigate(`/meal-kit/${selectedKit._id}`)}
                        className="px-6 py-2 rounded-lg font-medium transition-all hover:shadow-md"
                        style={{
                          backgroundColor: colors.primary,
                          color: 'white',
                        }}
                      >
                        View details
                      </button>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold mb-3 flex items-center" style={{ color: colors.dark }}>
                        <svg className="h-5 w-5 mr-2" style={{ color: colors.primary }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        Main ingredients
                      </h3>
                      <div className="grid grid-cols-2 gap-2">
                        {selectedKit.ingredients.slice(0, 4).map((item, index) => (
                          <div
                            key={index}
                            className="flex items-center p-2 rounded-lg"
                            style={{ backgroundColor: `${colors.primary}10` }}
                          >
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center mr-2"
                              style={{ backgroundColor: colors.primary, color: 'white' }}
                            >
                              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                            <span className="text-sm">
                              {item.quantity} {item.unit} {item.ingredient?.name}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          )}
        </AnimatePresence>
      </div>
    </PageLayout>
  );
};

export default MealKitsPage;