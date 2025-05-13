import PageLayout from "../components/PageLayout";
import React, { useState, useRef, useEffect } from "react";
import { motion,AnimatePresence  } from "framer-motion";
import Button from "../components/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router-dom";
import { Dialog } from '@headlessui/react';
import { useCart } from '../context/CartContext';
import toast from 'react-hot-toast';
import { 
  PlayCircleIcon, 
  SparklesIcon, 
  PhotoIcon,
  StarIcon,
  PlusIcon 
} from '@heroicons/react/24/outline';
import axios from "axios";
import Chatbot from '../components/Chatbot1';

import {
  faBook,
  faBullhorn,
  faHandshake,
  faUsers, faEnvelope, 
  faPhoneAlt, 
  faMapMarkerAlt,
  faMap,
  faEnvelopeOpenText
} from "@fortawesome/free-solid-svg-icons";

const LandingPage = () => {
  const [menuItems, setMenuItems] = useState([]);
  const [mainImage, setMainImage] = useState("");
  const [direction, setDirection] = useState(1);
  const mapContainerRef = useRef(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [isConfirmationOpen, setIsConfirmationOpen] = useState(false);
  const [pendingItem, setPendingItem] = useState(null);
  const [pendingServings, setPendingServings] = useState(1);
  useEffect(() => {
    axios.get("http://localhost:5000/api/mealkits")
      .then((res) => {
        setMenuItems(res.data);
        if (res.data.length > 0) {
          setMainImage(res.data[0].images?.[0]); // Ajoute ?. pour éviter une erreur si images est undefined
        }
      })
      .catch((err) => {
        console.error("Erreur lors du chargement des meal kits :", err);
      });
  }, []);

  const handleHover = (newImage) => {
    if (newImage !== mainImage) {
      setDirection(newImage > mainImage ? 1 : -1);
      setMainImage(newImage);
    }
  };
  
  const services = [
    {
      id: 1,
      title: "Meal Kits",
      description: "Order meal kits with detailed ingredients and recipes tailored to the number of people.",
      image: "Detailed.jpg"
    },
    {
      id: 2,
      title: "Customization",
      description: "Customize your meals based on your preferences for themed events or special occasions.",
      image: "Customization.jpg"
    },
    {
      id: 3,
      title: "Client Ambassadors",
      description: "Discover suggestions from our client ambassadors with photos and videos of their culinary experiences.",
      image: "Ambassadors.jpg"
    },
    {
      id: 4,
      title: "Healthy Meals",
      description: "Healthy meals tailored for specific profiles such as athletes, allergy sufferers, and more.",
      image: "Healthy.jpg"
    },
  ];
  // Configuration des notifications
const notify = {
  success: (message) => toast.success(message, {
    icon: '👨‍🍳',
    style: {
      background: '#2EC4B6',
      color: '#fff',
    },
  }),
  error: (message) => toast.error(message, {
    icon: '⚠️',
    style: {
      background: '#FF6B6B',
      color: '#fff',
    },
  }),
  loading: (message) => toast.loading(message, {
    style: {
      background: '#292F36',
      color: '#fff',
    },
  }),
  promise: (promise, messages) => toast.promise(promise, messages),
};

const handleAddToCartWithConfirmation = (item) => {
  setPendingItem(item);
  setIsConfirmationOpen(true);
};

const handleConfirmAddToCart = () => {
  if (pendingItem) {
    notify.promise(
      new Promise((resolve) => {
        addToCart(pendingItem, pendingServings);
        setTimeout(() => resolve(), 1000);
      }),
      {
        loading: 'Ajout au panier...',
        success: `${pendingServings} portion(s) de ${pendingItem.name} ajoutée(s) au panier`,
        error: 'Erreur lors de l\'ajout au panier',
      }
    );
  }
  setIsConfirmationOpen(false);
};
  return (
    <PageLayout>
       <div id="home" className="flex flex-col space-y-10">
    {/* Header section */}
<div className="relative overflow-hidden bg-gradient-to-br  py-16 px-4 sm:px-6 lg:px-8">
  {/* Enhanced decorative elements with subtle animation */}
  <div className="absolute inset-0">
    <motion.div 
      className="absolute top-20 -left-20 w-72 h-72 rounded-full bg-[#FA8072]/20 blur-[100px]"
      animate={{ opacity: [0.3, 0.5, 0.3] }}
      transition={{ duration: 8, repeat: Infinity }}
    ></motion.div>
    <motion.div 
      className="absolute bottom-10 -right-20 w-80 h-80 rounded-full bg-[#FA8072]/20 blur-[100px]"
      animate={{ opacity: [0.4, 0.6, 0.4] }}
      transition={{ duration: 10, repeat: Infinity, delay: 2 }}
    ></motion.div>
  </div>

  <div className="relative max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-16">
    {/* Text content - made more responsive */}
    <div className="lg:w-1/2 space-y-6 lg:space-y-8 text-center lg:text-left">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight">
          Elevate Your <span className="text-[#FA8072]">Dining</span> Experience
        </h1>
        <p className="text-lg sm:text-xl text-gray-300 mt-4 sm:mt-6 max-w-2xl mx-auto lg:mx-0">
          Revolutionize your restaurant's digital presence with our intuitive menu platform.
        </p>
        <div className="mt-4 p-3 bg-white/5 backdrop-blur-sm rounded-lg inline-block">
          <p className="text-[#FA8072] font-medium text-sm sm:text-base">
            Real-time updates • Stunning visuals • Seamless management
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
          onClick={() => navigate("/create-kits")}
          className="relative overflow-hidden px-6 sm:px-8 py-3 sm:py-3.5 bg-[#FA8072] hover:bg-[#E57366] text-white font-medium rounded-full shadow-lg hover:shadow-xl hover:shadow-[#FA8072]/30 transition-all duration-300 group"
        >
          <span className="relative z-10">Create Your Menu Kit</span>
          <span className="absolute inset-0 bg-[#FF6347] opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-full"></span>
        </Button>
        <Button
          onClick={() => navigate("/demo")}
          className="px-6 sm:px-8 py-3 sm:py-3.5 bg-transparent hover:bg-white/10 text-white font-medium rounded-full border border-white/20 hover:border-[#FA8072]/50 transition-all duration-300 flex items-center justify-center gap-2"
        >
          <PlayCircleIcon className="w-5 h-5 text-[#FA8072]" />
          <span>View Live Demo</span>
        </Button>
      </motion.div>
    </div>

    {/* Enhanced image container with responsive sizing */}
    <div className="w-full lg:w-1/2 flex justify-center relative mt-8 lg:mt-0">
      <motion.div
        key="preview-container"
        className="relative w-full max-w-2xl lg:max-w-none"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        {/* Dynamic background elements */}
        <motion.div 
          className="absolute -top-6 -left-6 w-32 h-32 rounded-full bg-[#FA8072]/10 blur-xl z-0"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity }}
        ></motion.div>
        <motion.div 
          className="absolute -bottom-6 -right-6 w-40 h-40 rounded-full bg-[#FA8072]/10 blur-xl z-0"
          animate={{ y: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, delay: 1 }}
        ></motion.div>
        
        {/* Main image container with responsive aspect ratio */}
        <motion.div
          className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10 bg-gradient-to-br from-[#FA8072]/10 to-black/20 backdrop-blur-sm"
          whileHover={{ scale: 1.01 }}
        >
          <div className="aspect-[4/3] lg:aspect-[16/9] w-full overflow-hidden relative">
            <AnimatePresence mode="wait">
              <motion.img
                key={mainImage}
                src={mainImage || "/default-menu-image.jpg"}
                alt="Our signature cuisine"
                className="absolute w-full h-full object-cover"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                transition={{ 
                  duration: 0.5,
                  ease: [0.33, 1, 0.68, 1]
                }}
                onError={(e) => {
                  e.currentTarget.src = "/default-menu-image.jpg";
                }}
              />
            </AnimatePresence>
          </div>
          
          {/* Enhanced overlay elements */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/20 pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/60 to-transparent"></div>
          <motion.div 
            className="absolute bottom-6 left-6 text-white font-medium text-base lg:text-lg flex items-center gap-2"
            whileHover={{ x: 5 }}
          >
            <motion.span
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
            >
              <SparklesIcon className="w-5 h-5 text-[#FA8072]" />
            </motion.span>
            <span>Our Speciality</span>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  </div>
</div>

{/* Menu Section */}
<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-0 ">
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    viewport={{ once: true }}
    className="text-center mb-16"
  >
    <span className="inline-block px-4 py-2 rounded-full bg-[#FA8072]/10 border border-[#FA8072]/20 text-[#FA8072] font-medium text-sm mb-4">
      Culinary Excellence
    </span>
    <h2 className="text-3xl md:text-4xl font-bold text-white">
      Our <span className="text-[#FA8072]">Signature</span> Creations
    </h2>
    <p className="text-gray-200 max-w-2xl mx-auto mt-4">
      Each dish is crafted with premium ingredients and culinary expertise
    </p>
  </motion.div>
  
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
    {menuItems.map((item) => (
      <motion.div
        key={item.id}
        className=" rounded-xl overflow-hidden shadow-md group hover:shadow-lg transition-all duration-300 border border-transparent  hover:border-[#FA8072]/40"
        onMouseEnter={() => handleHover(item.images?.[0])}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        viewport={{ once: true }}
      >
        {/* Image with hover effect */}
        <div className="relative pt-[100%] overflow-hidden bg-gray-50">
          <img
            src={item.images?.[0]}
            alt={item.name}
            className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {/* Popular badge */}
          {item.isPopular && (
            <div className="absolute top-3 right-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FA8072] text-white text-xs font-bold shadow-lg">
                <SparklesIcon className="w-3 h-3 mr-1" />
                Chef's Pick
              </span>
            </div>
          )}
          {/* Dietary tags */}
          {item.tags && (
            <div className="absolute bottom-3 left-3 flex gap-2">
              {item.tags.map(tag => (
                <span key={tag} className="inline-block px-2 py-1 rounded-full bg-white/5 text-gray-800 text-xs shadow-sm">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-grow">
          <div className="flex-grow">
            <div className="flex justify-between items-start mb-2">
              <h3 className="text-lg font-bold text-white group-hover:text-[#FA8072] transition-colors">
                {item.name}
              </h3>
              {item.rating && (
                <div className="flex items-center bg-transparent px-2 py-1 rounded-full">
                  <StarIcon className="w-4 h-4 text-[#FA8072] mr-1" />
                  <span className="text-xs font-bold text-gray-800">{item.rating}</span>
                </div>
              )}
            </div>
            <p className="text-gray-300 text-sm mb-4 line-clamp-2">
              {item.description || "Delicately prepared with the finest ingredients"}
            </p>
          </div>
          
          <div className="flex justify-between items-center mt-auto">
            <span className="text-lg font-bold text-[#FA8072]">{item.price}</span>
            <button 
  className="bg-[#FA8072] hover:bg-[#e57366] text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-md hover:shadow-[#FA8072]/40 flex items-center gap-2"
  onClick={() => handleAddToCartWithConfirmation(item)}
>
  <PlusIcon className="w-4 h-4" />
  Add to Cart
</button>
          </div>
        </div>
      </motion.div>
    ))}
  </div>
</div>

{/* Services Section */}
<div id="services" className="py-16 ">
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
      className="text-center mb-16"
    >
      <span className="inline-block px-4 py-2 rounded-full bg-[#FA8072]/10 border border-[#FA8072]/20 text-[#FA8072] font-medium text-sm mb-4">
        What We Offer
      </span>
      <h2 className="text-3xl md:text-4xl font-bold text-white">
        Our <span className="text-[#FA8072]">Services</span>
      </h2>
      <p className="text-white max-w-2xl mx-auto mt-4">
        Comprehensive solutions for your culinary needs
      </p>
    </motion.div>

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {services.map((service) => (
        <motion.div
          key={service.id}
          className=" rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          viewport={{ once: true }}
        >
          <div className="relative h-48 overflow-hidden">
            <img
              src={service.image}
              alt={service.title}
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/0 to-transparent"></div>
          </div>
          <div className="p-5">
            <h3 className="text-xl font-bold text-white mb-2">{service.title}</h3>
            <p className="text-gray-300 text-sm">{service.description}</p>
          </div>
        </motion.div>
      ))}
    </div>
  </div>
</div>
              {/* About Us Section */}
<div id="aboutus" className="py-0 md:py-0 relative overflow-hidden bg-gradient-to-br">
  {/* Decorative elements */}
  <div className="absolute inset-0 opacity-20">
    <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-[#FA8072] blur-[100px]"></div>
    <div className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full bg-[#FA8072] blur-[100px]"></div>
  </div>

  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* Section Header */}
    <motion.div 
      className="text-center mb-16"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      <span className="inline-block px-4 py-2 rounded-full bg-[#FA8072]/10 border border-[#FA8072]/20 text-[#FA8072] font-medium text-sm mb-4">
        Who We Are
      </span>
      <h2 className="text-4xl md:text-5xl font-bold text-white">
        About <span className="text-[#FA8072]">Our Journey</span>
      </h2>
    </motion.div>

    {/* Cards Grid */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Our Story Card */}
      <motion.div
        className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300 flex flex-col items-center text-center h-full"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        viewport={{ once: true }}
        whileHover={{ y: -5 }}
      >
        <div className="mb-6 p-4 bg-[#FA8072]/10 rounded-full">
          <FontAwesomeIcon 
            icon={faBook} 
            className="h-8 w-8 text-[#FA8072]" 
          />
        </div>
        <h3 className="text-xl font-bold text-white mb-4">Our Story</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          Founded with passion, we're dedicated to revolutionizing meal experiences through innovative kits and custom plans that make cooking effortless and enjoyable for everyone.
        </p>
      </motion.div>

      {/* Our Mission Card */}
      <motion.div
        className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300 flex flex-col items-center text-center h-full"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        viewport={{ once: true }}
        whileHover={{ y: -5 }}
      >
        <div className="mb-6 p-4 bg-[#FA8072]/10 rounded-full">
          <FontAwesomeIcon 
            icon={faBullhorn} 
            className="h-8 w-8 text-[#FA8072]" 
          />
        </div>
        <h3 className="text-xl font-bold text-white mb-4">Our Mission</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          To craft personalized, nutritionally-balanced meals that cater to all dietary needs while championing sustainable practices and uncompromising quality.
        </p>
      </motion.div>

      {/* Our Values Card */}
      <motion.div
        className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300 flex flex-col items-center text-center h-full"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        viewport={{ once: true }}
        whileHover={{ y: -5 }}
      >
        <div className="mb-6 p-4 bg-[#FA8072]/10 rounded-full">
          <FontAwesomeIcon 
            icon={faHandshake} 
            className="h-8 w-8 text-[#FA8072]" 
          />
        </div>
        <h3 className="text-xl font-bold text-white mb-4">Our Values</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          Integrity, innovation, and customer delight drive us. We're committed to ethical sourcing, culinary excellence, and creating memorable food experiences.
        </p>
      </motion.div>

      {/* Our Team Card */}
      <motion.div
        className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300 flex flex-col items-center text-center h-full"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        viewport={{ once: true }}
        whileHover={{ y: -5 }}
      >
        <div className="mb-6 p-4 bg-[#FA8072]/10 rounded-full">
          <FontAwesomeIcon 
            icon={faUsers} 
            className="h-8 w-8 text-[#FA8072]" 
          />
        </div>
        <h3 className="text-xl font-bold text-white mb-4">Our Team</h3>
        <p className="text-gray-300 text-sm leading-relaxed">
          A symphony of Michelin-trained chefs, certified nutritionists, and hospitality experts collaborating to deliver exceptional culinary experiences.
        </p>
      </motion.div>
    </div>
  </div>
</div>
             {/* Contact Section */}
<div id="contact" className="py-0 md:py-5 relative overflow-hidden bg-gradient-to-br ">
  {/* Decorative elements */}
  <div className="absolute inset-0 opacity-20">
    <div className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full bg-[#FA8072] blur-[100px]"></div>
    <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-[#FA8072] blur-[100px]"></div>
  </div>
  
  <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    {/* Section Header */}
    <motion.div 
      className="text-center mb-16"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      viewport={{ once: true }}
    >
      <span className="inline-block px-4 py-2 rounded-full bg-[#FA8072]/10 border border-[#FA8072]/20 text-[#FA8072] font-medium text-sm mb-4">
        Get In Touch
      </span>
      <h2 className="text-4xl md:text-5xl font-bold text-white">
        Contact <span className="text-[#FA8072]">Our Team</span>
      </h2>
      <p className="text-gray-300 max-w-2xl mx-auto mt-4">
        We're here to answer your questions and help you get started
      </p>
    </motion.div>

    {/* Contact Content */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Contact Information */}
      <motion.div
        className="bg-white/5 rounded-2xl p-8 backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300 h-full"
        initial={{ opacity: 0, x: -30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
      >
        <div className="flex flex-col items-center text-center h-full">
          <div className="mb-8 p-4 bg-[#FA8072]/10 rounded-full">
            <FontAwesomeIcon 
              icon={faEnvelope} 
              className="h-8 w-8 text-[#FA8072]" 
            />
          </div>
          <h3 className="text-2xl font-bold text-white mb-6">Contact Information</h3>
          
          <div className="space-y-5 w-full max-w-md">
            <div className="flex items-start gap-4">
              <FontAwesomeIcon 
                icon={faEnvelopeOpenText} 
                className="h-5 w-5 text-[#FA8072] mt-1" 
              />
              <div className="text-left">
                <p className="text-gray-400 text-sm">Email</p>
                <a 
                  href="mailto:info@themenufy.com" 
                  className="text-white hover:text-[#FA8072] transition-colors font-medium"
                >
                  info@themenufy.com
                </a>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <FontAwesomeIcon 
                icon={faPhoneAlt} 
                className="h-5 w-5 text-[#FA8072] mt-1" 
              />
              <div className="text-left">
                <p className="text-gray-400 text-sm">Phone</p>
                <a 
                  href="tel:+15148033030" 
                  className="text-white hover:text-[#FA8072] transition-colors font-medium"
                >
                  +1 (514) 803-3030
                </a>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <FontAwesomeIcon 
                icon={faMapMarkerAlt} 
                className="h-5 w-5 text-[#FA8072] mt-1" 
              />
              <div className="text-left">
                <p className="text-gray-400 text-sm">Address</p>
                <p className="text-white font-medium">
                  Laval, Quebec, Canada H7T 0B2
                </p>
              </div>
            </div>
            
            <div className="pt-4 mt-6 border-t border-white/10">
              <h4 className="text-white font-medium mb-3">Business Hours</h4>
              <p className="text-gray-300 text-sm">
                Monday - Friday: 9:00 AM - 5:00 PM<br />
                Saturday: 10:00 AM - 2:00 PM<br />
                Sunday: Closed
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Map Location */}
      <motion.div
        className="bg-white/5 rounded-2xl overflow-hidden backdrop-blur-lg border border-white/10 hover:border-[#FA8072]/30 transition-all duration-300"
        initial={{ opacity: 0, x: 30 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        whileHover={{ scale: 1.01 }}
      >
        <div className="p-6">
          <div className="flex flex-col items-center text-center mb-6">
            <div className="mb-4 p-4 bg-[#FA8072]/10 rounded-full">
              <FontAwesomeIcon 
                icon={faMap} 
                className="h-8 w-8 text-[#FA8072]" 
              />
            </div>
            <h3 className="text-2xl font-bold text-white">Our Location</h3>
          </div>
          
          <div className="h-80 w-full rounded-xl overflow-hidden relative">
            <div 
              ref={mapContainerRef}
              className="absolute inset-0 w-full h-full"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent pointer-events-none"></div>
            <div className="absolute bottom-4 left-4 right-4 bg-white/5 backdrop-blur-sm rounded-lg p-3 border border-white/10">
              <p className="text-white text-sm font-medium">
                <FontAwesomeIcon icon={faMapMarkerAlt} className="text-[#FA8072] mr-2" />
                Our headquarters in Laval, Quebec
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
    
    {/* Optional Contact Form could be added here */}
  </div>
</div>
            </div>
            {/* Confirmation Dialog */}
<Dialog
  open={isConfirmationOpen}
  onClose={() => setIsConfirmationOpen(false)}
  className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto"
>
  <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
  
  <div className="relative bg-white rounded-lg max-w-md mx-auto p-6 z-50" style={{ backgroundColor: '#292F36', color: 'white' }}>
    <Dialog.Title className="text-lg font-bold mb-4">
      Confirmer l'ajout au panier
    </Dialog.Title>
    
    <Dialog.Description className="mb-4">
      Êtes-vous sûr de vouloir ajouter "{pendingItem?.name}" à votre panier ?
    </Dialog.Description>
    
    <div className="mb-4">
      <label className="block font-medium mb-2">Nombre de portions</label>
      <div className="flex flex-wrap gap-2">
        {[1, 2, 3, 4,5].map((num) => (
          <button
            key={num}
            onClick={() => setPendingServings(num)}
            className={`px-4 py-2 rounded-lg transition-all font-medium ${
              pendingServings === num ? 'text-white shadow-md' : 'hover:bg-white/10'
            }`}
            style={{
              backgroundColor: pendingServings === num ? '#FA8072' : 'transparent',
              border: `1px solid #FA8072`,
              color: pendingServings === num ? 'white' : 'white'
            }}
          >
            {num}
          </button>
        ))}
      </div>
    </div>
    <div className="flex justify-end space-x-3">
      <button
        onClick={() => setIsConfirmationOpen(false)}
        className="px-4 py-2 rounded-lg border border-gray-300"
        style={{ color: 'white', borderColor: '#FA8072' }}
      >
        Annuler
      </button>
      <button
        onClick={handleConfirmAddToCart}
        className="px-4 py-2 rounded-lg text-white"
        style={{ backgroundColor: '#FA8072' }}
      >
        Confirmer
      </button>
    </div>
  </div>
</Dialog>
<Chatbot />

    </PageLayout>
  );
};

export default LandingPage;