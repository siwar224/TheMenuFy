import React from "react";
import { motion } from "framer-motion";
import { 
  ClipboardDocumentCheckIcon,
  ArrowsPointingOutIcon,
  UserGroupIcon,
  HeartIcon
} from "@heroicons/react/24/outline";

const ServicesPage = () => {
  const services = [
    {
      id: 1,
      title: "Detailed Meal Kits",
      description: "Order meal kits with detailed ingredients and recipes tailored to the number of people.",
      icon: <ClipboardDocumentCheckIcon className="w-10 h-10 text-[#FA8072]" />,
      image: "Detailed.jpg"
    },
    {
      id: 2,
      title: "Meal Customization",
      description: "Customize your meals based on your preferences for themed events or special occasions.",
      icon: <ArrowsPointingOutIcon className="w-10 h-10 text-[#00D4FF]" />,
      image: "Customization.jpg"
    },
    {
      id: 3,
      title: "Client Ambassadors",
      description: "Discover suggestions from our client ambassadors with photos and videos of their culinary experiences.",
      icon: <UserGroupIcon className="w-10 h-10 text-[#FA8072]" />,
      image: "Ambassadors.jpg"
    },
    {
      id: 4,
      title: "Healthy Meals",
      description: "Healthy meals tailored for specific profiles such as athletes, allergy sufferers, and more.",
      icon: <HeartIcon className="w-10 h-10 text-[#00D4FF]" />,
      image: "Healthy.jpg"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section with Background Image */}
      <section className="relative h-96 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="service culinary.jpg" // Replace with your high-quality image
            alt="Culinary services"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-black/40"></div>
        </div>
        
        <div className="relative z-10 h-full flex flex-col justify-center text-center px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
              Our <span className="text-[#FA8072]">Services</span>
            </h1>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto">
              Discover how we can transform your culinary experience with our tailored solutions
            </p>
          </motion.div>
        </div>
      </section>

      {/* Introduction Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <div className="inline-block mb-6">
              <div className="w-20 h-1 bg-[#FA8072] mx-auto"></div>
              <div className="w-20 h-1 bg-[#ca5e5e] mx-auto mt-1"></div>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Elevate Your Dining Experience
            </h2>
            <p className="text-lg text-gray-600">
              We combine culinary expertise with innovative technology to deliver exceptional meal solutions tailored to your needs. Whether you're hosting an event or simply enjoying a home-cooked meal, our services are designed to impress.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={service.id}
                className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300"
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>
                <div className="p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-2 bg-[#FA8072]/10 rounded-lg mr-4">
                      {service.icon}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{service.title}</h3>
                  </div>
                  <p className="text-gray-600">{service.description}</p>
                  <button className="mt-6 text-[#FA8072] font-medium hover:text-[#E57366] transition-colors flex items-center">
                    Learn more
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#FA8072] to-[#FF9A5A]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Transform Your Meals?
            </h2>
            <p className="text-xl text-white mb-8 max-w-3xl mx-auto">
              Join thousands of satisfied customers enjoying our premium meal services.
            </p>
            <motion.button
              className="bg-white text-[#FA8072] font-bold px-8 py-4 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Get Started Today
            </motion.button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default ServicesPage;