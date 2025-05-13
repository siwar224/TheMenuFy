import React from "react";
import { motion } from "framer-motion";
import { 
  SparklesIcon,
  HeartIcon,
  LightBulbIcon,
  UserGroupIcon 
} from "@heroicons/react/24/outline";

const AboutUs = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Image de fond culinaire avec overlay sombre */}
      <div className="absolute inset-0 z-0">
        <img
          src="register1.jpg" // Remplacez par votre image
          alt="Culinary background"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/70"></div>
      </div>

      {/* Contenu principal */}
      <motion.div
        className="relative z-10 container mx-auto px-6 py-24 flex flex-col items-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        {/* En-tête */}
        <motion.div
          className="text-center mb-16"
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-[#FA8072]/20 border border-[#FA8072]/30 text-[#FA8072] text-sm font-medium mb-4">
            <SparklesIcon className="w-4 h-4 mr-2" />
            OUR STORY
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6">
            Redefining <span className="text-[#FA8072]">Dining</span> Experiences
          </h1>
          <p className="text-lg text-gray-200 max-w-3xl mx-auto">
            At <span className="font-semibold text-[#FA8072]">TheMenuFy</span>, we blend culinary artistry with innovative technology to create unforgettable meal experiences.
          </p>
        </motion.div>

        {/* Grille de valeurs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-20 w-full">
          {[
            {
              icon: <HeartIcon className="w-10 h-10 text-[#FA8072]" />,
              title: "Passion",
              text: "Crafted with love by culinary experts"
            },
            {
              icon: <LightBulbIcon className="w-10 h-10 text-[#FA8072]" />,
              title: "Innovation",
              text: "Cutting-edge meal customization"
            },
            {
              icon: <SparklesIcon className="w-10 h-10 text-[#FA8072]" />,
              title: "Quality",
              text: "Premium ingredients, every time"
            },
            {
              icon: <UserGroupIcon className="w-10 h-10 text-[#FA8072]" />,
              title: "Community",
              text: "Join our food-loving family"
            }
          ].map((item, index) => (
            <motion.div
              key={index}
              className="bg-white/10 backdrop-blur-md rounded-xl p-8 border border-white/20 hover:border-[#FA8072]/40 transition-all duration-300 h-full"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 + index * 0.1 }}
              whileHover={{ y: -5, backgroundColor: 'rgba(255,255,255,0.15)' }}
            >
              <div className="mb-5 p-3 bg-[#FA8072]/20 rounded-full w-16 h-16 flex items-center justify-center">
                {item.icon}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{item.title}</h3>
              <p className="text-gray-200">{item.text}</p>
            </motion.div>
          ))}
        </div>

        {/* Section Mission */}
        <motion.div
          className="relative bg-gradient-to-r p-[1px] rounded-2xl max-w-4xl w-full mb-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="bg-gray-50/10 backdrop-blur-md rounded-2xl p-8 md:p-12">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-6 text-center">
              <span className="inline-block w-12 h-1 bg-[#FA8072] mx-2 align-middle"></span>
              Our Mission
              <span className="inline-block w-12 h-1 bg-[#FA8072] mx-2 align-middle"></span>
            </h2>
            <p className="text-lg text-gray-200 mb-6 text-center">
              We're revolutionizing the food industry by bridging the gap between professional chefs and home cooking enthusiasts. Our platform delivers restaurant-quality meal kits with foolproof instructions.
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              {[
                "Sustainable Sourcing",
                "Dietary Customization",
                "Chef-Curated Recipes"
              ].map((item, index) => (
                <motion.span
                  key={index}
                  className="px-4 py-2 bg-white/10 rounded-full text-sm text-gray-200 border border-white/20"
                  whileHover={{ scale: 1.05 }}
                >
                  {item}
                </motion.span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          className="text-center"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <motion.a
            href="/contact"
            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-[#FA8072] to-[#FF9A5A] text-white font-semibold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group relative overflow-hidden"
            whileHover={{ scale: 1.05 }}
          >
            <span className="relative z-10">Join Our Culinary Journey</span>
            <span className="absolute inset-0 bg-gradient-to-r from-[#FF6347] to-[#FF8C66] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></span>
          </motion.a>
        </motion.div>
      </motion.div>
    </div>
  );
};

export default AboutUs;