import React, { useState } from "react";
import BlurContainer from "../components/blurContainer";
import { MapPin, Users, Euro } from "lucide-react";
import { motion } from "framer-motion";

const restaurants = [
  {
    id: 1,
    name: "Le Jardin d'El Ali",
    description: "Un restaurant tunisien traditionnel offrant une expérience culinaire authentique.",
    price: 20,
    country: "Tunisia",
    userType: "all",
    image: "/restaurants/jardin-ali.jpg",
  },
  {
    id: 2,
    name: "Sushi World",
    description: "Sushi frais préparé selon des recettes japonaises.",
    price: 30,
    country: "Japan",
    userType: "all",
    image: "/restaurants/sushi-world.jpg",
  },
  {
    id: 3,
    name: "Le Gourmet Français",
    description: "Une cuisine raffinée dans un cadre chic.",
    price: 40,
    country: "France",
    userType: "all",
    image: "/restaurants/gourmet-francais.jpg",
  },
  {
    id: 4,
    name: "La Table de Marrakech",
    description: "Cuisine marocaine riche en saveurs et épices.",
    price: 25,
    country: "Morocco",
    userType: "all",
    image: "/restaurants/table-marrakech.jpg",
  },
  {
    id: 5,
    name: "La Mer Mediterranée",
    description: "Spécialités de fruits de mer fraîches en bord de mer.",
    price: 35,
    country: "Tunisia",
    userType: "all",
    image: "/restaurants/mer-mediterranee.jpg",
  },
  {
    id: 6,
    name: "Pasta Italia",
    description: "Pâtes fraîches faites maison avec des ingrédients italiens de qualité.",
    price: 18,
    country: "Italy",
    userType: "all",
    image: "/restaurants/pasta-italia.jpg",
  },
];

const CataloguePage = () => {
  const [filters, setFilters] = useState({
    priceRange: [0, 50],
    country: "all",
    userType: "all",
  });

  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const inPriceRange = restaurant.price >= filters.priceRange[0] && restaurant.price <= filters.priceRange[1];
    const matchCountry = filters.country === "all" || restaurant.country === filters.country;
    const matchUserType = filters.userType === "all" || restaurant.userType === filters.userType;
    const matchCategory = selectedCategory === "All" || restaurant.name.toLowerCase().includes(selectedCategory.toLowerCase());
    return inPriceRange && matchCountry && matchUserType && matchCategory;
  });

  return (
    <div className="relative min-h-screen py-20 px-6 lg:px-16">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/bg.jpg')",
          boxShadow: "inset 0 0 0 2000px rgba(0,0,0,0.4)",
        }}
      />
      <div className="relative z-10 max-w-7xl mx-auto">
        <BlurContainer className="p-6 rounded-2xl">
          <h1 className="text-5xl font-light text-white mb-12 text-center font-poppins tracking-tight leading-relaxed">
            Explorez nos restaurants du monde entier !
          </h1>

          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filtres en sidebar */}
            <motion.div
              className="lg:w-1/4 w-full space-y-6 text-white"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              {/* Pays */}
              <div className="space-y-2">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Pays
                </h2>
                <div className="flex flex-wrap gap-2">
                  {["all", "Tunisia", "Japan", "France", "Morocco", "Italy"].map((country) => (
                    <button
                      key={country}
                      onClick={() => setFilters({ ...filters, country })}
                      className={`px-4 py-1 rounded-full border ${
                        filters.country === country
                          ? "bg-white text-black font-bold"
                          : "bg-black/30 hover:bg-black/40"
                      } transition`}
                    >
                      {country === "all" ? "Tous" : country}
                    </button>
                  ))}
                </div>
              </div>

              {/* Type d'utilisateur */}
              <div className="space-y-2">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Type d'utilisateur
                </h2>
                <div className="flex flex-wrap gap-2">
                  {["all", "regular", "athlete", "diabetic"].map((type) => (
                    <button
                      key={type}
                      onClick={() => setFilters({ ...filters, userType: type })}
                      className={`px-4 py-1 rounded-full border ${
                        filters.userType === type
                          ? "bg-white text-black font-bold"
                          : "bg-black/30 hover:bg-black/40"
                      } transition`}
                    >
                      {type === "all"
                        ? "Tous"
                        : type === "regular"
                        ? "Classique"
                        : type === "athlete"
                        ? "Athlète"
                        : "Diabétique"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Prix */}
              <div className="space-y-2">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <Euro className="w-5 h-5" />
                  Prix maximum
                </h2>
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={filters.priceRange[1]}
                    onChange={(e) =>
                      setFilters({ ...filters, priceRange: [0, Number(e.target.value)] })
                    }
                    className="w-40 accent-[#FA8072]"
                  />
                  <span>{filters.priceRange[1]}€</span>
                </div>
              </div>
            </motion.div>

            {/* Liste des restaurants */}
            <div className="lg:w-3/4 w-full grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
              {filteredRestaurants.map((restaurant) => (
                <div
                  key={restaurant.id}
                  className="bg-black/20 backdrop-blur-md p-6 rounded-xl text-white hover:bg-black/30 transition-all flex flex-col justify-between h-[450px]"
                >
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="rounded-lg mb-4 w-full h-40 object-cover"
                  />
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">{restaurant.name}</h3>
                      <p className="text-sm mt-2 line-clamp-3">{restaurant.description}</p>
                    </div>
                  </div>
                 
                </div>
              ))}
            </div>
          </div>
        </BlurContainer>
      </div>
    </div>
  );
};

export default CataloguePage;
