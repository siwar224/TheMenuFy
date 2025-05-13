import React, { useState } from "react";
import { MapPin, Users, Euro, Star, Pizza, Salad, Soup } from "lucide-react";
import { motion } from "framer-motion";
import BlurContainer from "../components/blurContainer";

const restaurant = {
  name: "Le Gourmet",
  coverImage: "/restaurants/gourmet-cover.jpg",
  profileImage: "/restaurants/gourmet-profile.jpg",
  description: "Un restaurant gourmet offrant une expérience culinaire unique.",
};

const mealKits = [
    // tes kits de base
    {
      id: 3,
      name: "Pizza Margherita",
      description: "Tomates, mozzarella, basilic frais.",
      price: 15,
      category: "🍕 Pizzas",
      isBestSeller: false,
      image: "/kits/pizza.jpg",
    },
    {
      id: 4,
      name: "Tiramisu Classique",
      description: "Un dessert italien incontournable.",
      price: 7,
      category: "🍰 Desserts",
      isBestSeller: true,
      image: "/kits/tiramisu.jpg",
    },
    {
      id: 5,
      name: "Sushis du Chef",
      description: "Un assortiment de sushis frais.",
      price: 18,
      category: "🍣 Suggestions du chef",
      isBestSeller: true,
      image: "/kits/sushi.jpg",
    },
    {
      id: 6,
      name: "Smoothie Fruits Rouges",
      description: "Boisson saine et rafraîchissante.",
      price: 6,
      category: "🍷 Boissons",
      isBestSeller: false,
      image: "/kits/smoothie.jpg",
    },
    {
        id: 7,
        name: "Hamburger Maison",
        description: "Un burger juteux avec steak haché, cheddar, oignons caramélisés et sauce maison.",
        price: 12,
        category: "🍝 Plats principaux",
        isBestSeller: true,
        image: "/kits/hamburger.jpg", 
      },
      {
        id: 8,
        name: "Salade César",
        description: "Laitue croquante, poulet grillé, parmesan, croûtons et sauce césar.",
        price: 10,
        category: "🥗 Entrées",
        isBestSeller: false,
        image: "/kits/power-salad.jpg", 
      },
        ];
  
  

const RestaurantPage = () => {
  const [filters, setFilters] = useState({
    priceRange: [0, 50],
    categories: [],
    bestSeller: false,
  });

  const filteredMeals = mealKits.filter((kit) => {
    const inPriceRange = kit.price >= filters.priceRange[0] && kit.price <= filters.priceRange[1];
  
    const matchCategory = filters.categories.length === 0 || filters.categories.includes(kit.category);
    const matchBestSeller = !filters.bestSeller || kit.isBestSeller;
  
    return inPriceRange && matchCategory && matchBestSeller;
  });
  
 
  
  
  return (
<div className="relative min-h-screen py-20 px-6 lg:px-16 flex bg-transparent">
{/* Fond flou avec l'image de login1.jpg */}
<div className="absolute inset-0 bg-gradient-to-r from-[#ebb6a9] via-white to-[#ebb6a9]" />


      <div className="w-72 p-6 bg-white/20 rounded-2xl shadow-xl z-10 backdrop-blur-md">
  <h3 className="text-black text-2xl font-bold mb-6">Filtres</h3>

  {/* Catégories avec chips/icônes */}
  <div className="mb-8">
    <h4 className="text-black font-semibold mb-4">Catégories</h4>
    <div className="flex flex-wrap gap-2">
      {[
        { label: " Entrées", icon: <Salad size={16} /> },
        { label: " Plats principaux", icon: <Soup size={16} /> },
        { label: " Pizzas", icon: <Pizza size={16} /> },
        { label: " Suggestions du chef", icon: <Star size={16} /> },
        { label: " Desserts", icon: <Star size={16} /> },
        { label: " Boissons", icon: <Star size={16} /> },
      ].map((cat) => (
        <motion.button
          key={cat.label}
          whileTap={{ scale: 0.95 }}
          onClick={() =>
            setFilters((prev) => ({
              ...prev,
              categories: prev.categories.includes(cat.label)
                ? prev.categories.filter((c) => c !== cat.label)
                : [...prev.categories, cat.label],
            }))
          }
          className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-sm transition backdrop-blur-sm ${
            filters.categories.includes(cat.label)
              ? "bg-black text-white font-bold shadow-md"
              : "bg-white/30 text-black hover:bg-white/50"
          }`}
        >
          {cat.icon}
          {cat.label}
        </motion.button>
      ))}
    </div>
  </div>

  {/* Best Seller */}
  <div className="mb-8">
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() =>
        setFilters((prev) => ({ ...prev, bestSeller: !prev.bestSeller }))
      }
      className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition ${
        filters.bestSeller
          ? "bg-black text-white shadow-lg"
          : "bg-black/20 hover:bg-black/30 text-black"
      }`}
    >
      <Star size={16} />
      Best Sellers
    </motion.button>
  </div>

  {/* Prix avec range et valeurs visibles */}
  <div>
    <h4 className="text-black font-semibold mb-4">Prix max</h4>
    <input
      type="range"
      min={0}
      max={50}
      value={filters.priceRange[1]}
      onChange={(e) =>
        setFilters({ ...filters, priceRange: [0, Number(e.target.value)] })
      }
      className="w-full accent-[#FA8072] mb-2"
    />
    <div className="flex justify-between text-sm text-black font-medium">
      <span>0€</span>
      <span>{filters.priceRange[1]}€</span>
    </div>
  </div>
</div>


      {/* Contenu principal du restaurant */}
      <div className="flex-1 ml-8 z-10 relative">
        <div
          className="relative mb-12 h-64 bg-cover bg-center rounded-lg"
          style={{
            backgroundImage: `url(${restaurant.coverImage})`,
          }}
        >
          <div className="absolute inset-0 bg-black/30 rounded-lg" />
          <div className="absolute bottom-2 left-6 text-white">
            <img
              src={restaurant.profileImage}
              alt={restaurant.name}
              className="w-24 h-24 rounded-full border-2 border-white"
            />
            <h1 className="text-4xl font-bold mt-4">{restaurant.name}</h1>
            <p className="text-lg mt-2">{restaurant.description}</p>
          </div>
        </div>

        {/* Affichage des repas filtrés */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {filteredMeals.map((kit) => (
           <div
           key={kit.id}
           className="bg-white/20 p-6 rounded-xl shadow-lg text-black hover:bg-gray-100 transition-all flex flex-col h-[450px] backdrop-blur-md"
         >
           {/* Image */}
           <img
             src={kit.image}
             alt={kit.name}
             className="rounded-lg mb-4 w-full h-40 object-cover"
           />
         
           {/* Contenu texte et prix */}
           <div className="flex-1 flex flex-col justify-between">
             <div className="flex-1">
               <h3 className="text-xl font-semibold">{kit.name}</h3>
               <p className="text-sm mt-2 line-clamp-3">{kit.description}</p>
             </div>
             <p className="text-lg font-bold mt-4">{kit.price}€</p>
           </div>
         
           {/* Boutons */}
           <div className="mt-4 flex justify-between gap-2">
             <button className="bg-black text-white font-semibold py-2 px-4 rounded-full hover:bg-black/80 transition">
               Détails
             </button>
             <button   className="bg-[#FA8072] text-white font-semibold py-2 px-4 rounded-full hover:bg-[#e96c60] transition">
               Ajouter au panier
             </button>
           </div>
         

         </div>
         
          ))}
        </div>
      </div>
    </div>
  );
};

export default RestaurantPage;
