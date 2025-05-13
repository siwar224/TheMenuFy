import PageLayout from "../components/PageLayout";
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Button from "../components/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router-dom";
import { 
  PlayCircleIcon, 
  SparklesIcon, 
  ArrowRightIcon,
  StarIcon,
  PlusIcon 
} from '@heroicons/react/24/outline';
import {
  faBook,
  faBullhorn,
  faHandshake,
  faUsers, 
  faEnvelope, 
  faPhoneAlt, 
  faMapMarkerAlt,
  faChartLine,
  faLightbulb,
  faShieldAlt
} from "@fortawesome/free-solid-svg-icons";

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [mainImage, setMainImage] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    // Simuler un chargement de produits
    const mockProducts = [
      {
        id: 1,
        name: "Premium Starter Kit",
        description: "Everything you need to get started with our platform",
        price: "$55",
        image: "/kits/custom.jpg",
        isPopular: true,
        tags: ["Bestseller", "New"]
      },
      {
        id: 2,
        name: "Business Solution",
        description: "Advanced features for growing businesses",
        price: "$99",
        image: "/kits/Simplify.jpg",
        rating: "4.8"
      },
      {
        id: 3,
        name: "Enterprise Package",
        description: "Custom solutions for large organizations",
        price: "Custom",
        image: "/kits/System.jpg",
        tags: ["Custom"]
      }
    ];
    setFeaturedProducts(mockProducts);
    setMainImage(mockProducts[0]?.image);
  }, []);

  const handleHover = (newImage) => {
    if (newImage !== mainImage) {
      setMainImage(newImage);
    }
  };

  const features = [
    {
      id: 1,
      title: "Easy Integration",
      description: "Seamlessly connect with your existing systems and workflows",
      icon: faChartLine
    },
    {
      id: 2,
      title: "Innovative Solutions",
      description: "Cutting-edge technology designed to solve real problems",
      icon: faLightbulb
    },
    {
      id: 3,
      title: "Secure Platform",
      description: "Enterprise-grade security to protect your data",
      icon: faShieldAlt
    },
    {
      id: 4,
      title: "24/7 Support",
      description: "Dedicated team ready to assist you anytime",
      icon: faUsers
    },
  ];

  return (
    <PageLayout>
      <div id="home" className="flex flex-col space-y-10">
        {/* Hero Section */}
        <div className="relative overflow-hidden bg-gradient-to-br  py-16 px-4 sm:px-6 lg:px-8">
          {/* Decorative elements */}
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-20 -left-20 w-72 h-72 rounded-full bg-red-500/20/20 blur-[100px]"
              animate={{ opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-10 -right-20 w-80 h-80 rounded-full bg-red-500/20/20 blur-[100px]"
              animate={{ opacity: [0.4, 0.6, 0.4] }}
              transition={{ duration: 10, repeat: Infinity, delay: 2 }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16">
            {/* Text content */}
            <div className="lg:w-1/2 space-y-6 lg:space-y-8 text-center lg:text-left">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight">
                  Transform Your <span className="text-red-400">Business</span> Today
                </h1>
                <p className="text-lg sm:text-xl text-gray-300 mt-4 sm:mt-6 max-w-2xl mx-auto lg:mx-0">
                  Discover innovative solutions that drive growth and efficiency for your organization.
                </p>
                <div className="mt-4 p-3 bg-white/5 backdrop-blur-sm rounded-lg inline-block">
                  <p className="text-red-400 font-medium text-sm sm:text-base">
                    Scalable • Secure • Customizable
                  </p>
                </div>
              </motion.div>

              <motion.div
                className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Button
                  onClick={() => navigate("/register")}
                  className="relative overflow-hidden px-6 sm:px-8 py-3 sm:py-3.5 text-white font-medium rounded-full shadow-lg hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 group"
                >
                  <span className="relative z-10">Get Started</span>
                  <span className="absolute inset-0 bg-red-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
                </Button>
                <Button
                  onClick={() => navigate("/demo")}
                  className="px-6 sm:px-8 py-3 sm:py-3.5 bg-transparent hover:bg-white/10 text-white font-medium rounded-full border border-white/20 hover:border-indigo-400/50 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <PlayCircleIcon className="w-5 h-5 text-red-400" />
                  <span>View Demo</span>
                </Button>
              </motion.div>
            </div>

            {/* Image container */}
            <div className="w-full lg:w-1/2 flex justify-center relative mt-8 lg:mt-0">
              <motion.div
                key="preview-container"
                className="relative w-full max-w-2xl lg:max-w-none"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <motion.div 
                  className="absolute -top-6 -left-6 w-32 h-32 rounded-full bg-red-500/20/10 blur-xl z-0"
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 6, repeat: Infinity }}
                />
                <motion.div 
                  className="absolute -bottom-6 -right-6 w-40 h-40 rounded-full bg-red-500/20/10 blur-xl z-0"
                  animate={{ y: [0, 5, 0] }}
                  transition={{ duration: 8, repeat: Infinity, delay: 1 }}
                />
                
                <motion.div
                  className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 bg-gradient-to-br from-indigo-500/10 to-black/20 backdrop-blur-sm"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="aspect-[4/3] lg:aspect-[16/9] w-full overflow-hidden relative">
                    <AnimatePresence mode="wait">
                      <motion.img
                        key={mainImage}
                        src={mainImage || "/default-image.jpg"}
                        alt="Product preview"
                        className="absolute w-full h-full object-cover"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        transition={{ 
                          duration: 0.5,
                          ease: [0.33, 1, 0.68, 1]
                        }}
                        onError={(e) => {
                          e.currentTarget.src = "/register1.jpg";
                        }}
                      />
                    </AnimatePresence>
                  </div>
                  
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent" />
                  <motion.div 
                    className="absolute bottom-6 left-6 text-white font-medium text-base lg:text-lg flex items-center gap-2"
                    whileHover={{ x: 5 }}
                  >
                    <motion.span
                      animate={{ rotate: [0, 10, -10, 0] }}
                      transition={{ repeat: Infinity, duration: 3 }}
                    >
                      <SparklesIcon className="w-5 h-5 text-red-400" />
                    </motion.span>
                    <span>Featured Product</span>
                  </motion.div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Featured Products Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-red-500/20/10 border border-indigo-500/20 text-red-400 font-medium text-sm mb-4">
              Our Solutions
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-white">
              Featured <span className="text-red-400">Products</span>
            </h2>
            <p className="text-gray-200 max-w-2xl mx-auto mt-4">
              Discover our most popular solutions designed to meet your business needs
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredProducts.map((product) => (
              <motion.div
                key={product.id}
                className="rounded-xl overflow-hidden shadow-md group hover:shadow-lg transition-all duration-300 border border-transparent hover:border-indigo-400/40"
                onMouseEnter={() => handleHover(product.image)}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: true }}
              >
                <div className="relative pt-[100%] overflow-hidden bg-gray-50">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {product.isPopular && (
                    <div className="absolute top-3 right-3">
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-red-500/20 text-white text-xs font-bold shadow-lg">
                        <SparklesIcon className="w-3 h-3 mr-1" />
                        Popular
                      </span>
                    </div>
                  )}
                  {product.tags && (
                    <div className="absolute bottom-3 left-3 flex gap-2">
                      {product.tags.map(tag => (
                        <span key={tag} className="inline-block px-2 py-1 rounded-full bg-white/80 text-gray-800 text-xs shadow-sm">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-grow">
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-bold text-white group-hover:text-red-400 transition-colors">
                        {product.name}
                      </h3>
                      {product.rating && (
                        <div className="flex items-center bg-white/80 px-2 py-1 rounded-full">
                          <StarIcon className="w-4 h-4 mr-1" />
                          <span className="text-xs font-bold text-gray-800">{product.rating}</span>
                        </div>
                      )}
                    </div>
                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">
                      {product.description}
                    </p>
                  </div>
                  
                  <div className="flex justify-between items-center mt-auto">
                    <span className="text-lg font-bold text-red-400">{product.price}</span>
                    <button 
                      className=" text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-md hover:shadow-indigo-500/40 flex items-center gap-2"
                    >
                      <ArrowRightIcon className="w-4 h-4" />
                      Learn More
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <div className="py-16 bg-gradient-to-br">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-block px-4 py-2 rounded-full bg-red-500/20/10 border border-indigo-500/20 text-red-400 font-medium text-sm mb-4">
                Why Choose Us
              </span>
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                Key <span className="text-red-400">Features</span>
              </h2>
              <p className="text-white max-w-2xl mx-auto mt-4">
                Powerful capabilities designed to help your business succeed
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature) => (
                <motion.div
                  key={feature.id}
                  className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-indigo-400/30 transition-all duration-300 h-full"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                >
                  <div className="mb-6 p-4 bg-red-500/20/10 rounded-full inline-flex">
                    <FontAwesomeIcon 
                      icon={feature.icon} 
                      className="h-6 w-6 text-red-400" 
                    />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-300 text-sm">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>

        {/* About Us Section */}
        <div className="py-16 relative overflow-hidden">
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-red-500/20 blur-[100px]" />
            <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-red-500/20 blur-[100px]" />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <span className="inline-block px-4 py-2 rounded-full bg-red-500/20/10 border border-indigo-500/20 text-red-400 font-medium text-sm mb-4">
                Who We Are
              </span>
              <h2 className="text-4xl md:text-5xl font-bold text-white">
                About <span className="text-red-400">Our Company</span>
              </h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-indigo-400/30 transition-all duration-300 flex flex-col items-center text-center h-full"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="mb-6 p-4 bg-red-500/20/10 rounded-full">
                  <FontAwesomeIcon 
                    icon={faBook} 
                    className="h-8 w-8 text-red-400" 
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Our Story</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Founded in 2015, we've grown from a small startup to a leading provider of business solutions.
                </p>
              </motion.div>

              <motion.div
                className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-indigo-400/30 transition-all duration-300 flex flex-col items-center text-center h-full"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="mb-6 p-4 bg-red-500/20/10 rounded-full">
                  <FontAwesomeIcon 
                    icon={faBullhorn} 
                    className="h-8 w-8 text-red-400" 
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Our Mission</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  To empower businesses with innovative technology that drives growth and efficiency.
                </p>
              </motion.div>

              <motion.div
                className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-indigo-400/30 transition-all duration-300 flex flex-col items-center text-center h-full"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="mb-6 p-4 bg-red-500/20/10 rounded-full">
                  <FontAwesomeIcon 
                    icon={faHandshake} 
                    className="h-8 w-8 text-red-400" 
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Our Values</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  Integrity, innovation, and customer success are at the core of everything we do.
                </p>
              </motion.div>

              <motion.div
                className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-indigo-400/30 transition-all duration-300 flex flex-col items-center text-center h-full"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                viewport={{ once: true }}
                whileHover={{ y: -5 }}
              >
                <div className="mb-6 p-4 bg-red-500/20/10 rounded-full">
                  <FontAwesomeIcon 
                    icon={faUsers} 
                    className="h-8 w-8 text-red-400" 
                  />
                </div>
                <h3 className="text-xl font-bold text-white mb-4">Our Team</h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  A diverse group of experts passionate about delivering exceptional solutions.
                </p>
              </motion.div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16 bg-gradient-to-r ">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <h2 className="text-3xl md:text-4xl font-bold text-white">
                Ready to Transform Your Business?
              </h2>
              <p className="text-indigo-100 text-xl max-w-3xl mx-auto">
                Join thousands of satisfied customers who trust our solutions.
              </p>
              <div className="mt-8">
                <Button
                  onClick={() => navigate("/signup")}
                  className="relative overflow-hidden px-8 py-4 bg-black hover:bg-gray-100 font-bold rounded-full shadow-lg hover:shadow-xl transition-all duration-300 group"
                >
                  <span className="relative z-10">Start Your Free Trial</span>
                  <span className="absolute inset-0 bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full" />
                </Button>
              </div>
              <p className="text-indigo-200 text-sm mt-4">
                No credit card required • 14-day free trial • Cancel anytime
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default HomePage;