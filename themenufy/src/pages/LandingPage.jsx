import PageLayout from "../components/PageLayout";
import React, { useState, useRef } from "react";
import { motion } from "framer-motion";
import Button from "../components/button";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import RecommendedSection from "../components/RecommendedSection";
import MyPersonalRecommendations from "../components/MyPersonalRecommendations";
import SmartRecommendationSection from "../components/SmartRecommendationSection";
import {
  faBook,
  faBullhorn,
  faHandshake,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";

const LandingPage = () => {
  const menuItems = [
    { id: 1, name: "Pizza Margherita", price: "$15.00", image: "/kits/pizza.jpg" },
    { id: 2, name: "Hamburger", price: "$25.00", image: "/kits/hamburger.jpg" },
    { id: 3, name: "Italian pasta", price: "$25.00", image: "/kits/Italian-pasta.jpg" },
    { id: 4, name: "Power Salad", price: "$15.00", image: "/kits/power-salad.jpg" },
  ];

  const services = [
    { id: 1, title: "Meal Kits", description: "Order meal kits with detailed ingredients and recipes tailored to the number of people.", image: "Detailed.jpg" },
    { id: 2, title: "Customization", description: "Customize your meals based on your preferences for themed events or special occasions.", image: "Customization.jpg" },
    { id: 3, title: "Client Ambassadors", description: "Discover suggestions from our client ambassadors with photos and videos of their culinary experiences.", image: "Ambassadors.jpg" },
    { id: 4, title: "Healthy Meals", description: "Healthy meals tailored for specific profiles such as athletes, allergy sufferers, and more.", image: "Healthy.jpg" },
  ];

  const [mainImage, setMainImage] = useState(menuItems[0].image);
  const [direction, setDirection] = useState(1);
  const mapContainerRef = useRef(null); // Création de la référence pour la carte

  const handleHover = (newImage) => {
    if (newImage !== mainImage) {
      setDirection(newImage > mainImage ? 1 : -1);
      setMainImage(newImage);
    }
  };
  return (
    <PageLayout title="Welcome to TheMenuFy">
       <div id="home" className="flex flex-col space-y-10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-8 px-4">
                <div className="flex flex-col space-y-6 md:w-1/2 text-center md:text-left">
                  <h1 className="text-3xl md:text-5xl font-bold text-white">
                    Welcome to TheMenuFy!
                  </h1>
                  <p className="text-lg text-white">
                    Manage your restaurant menus with ease and style. Customize,
                    update in real-time, and enhance customer experiences.
                  </p>
                  <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-4 sm:space-y-0">
                    <Button
                      style={{
                        backgroundColor: "#FA8072",
                        color: "white",
                        fontWeight: "600",
                        padding: "1rem 2rem",
                        borderRadius: "9999px",
                        transition: "all 0.3s ease",
                      }}
                      className="hover:bg-[#FF6347]"
                    >
                      Explore Our Menu
                    </Button>
                  </div>
                </div>
                <div className="md:w-1/2 flex justify-center overflow-hidden">
                  <motion.div
                    key={mainImage}
                    className="w-64 aspect-square rounded-full overflow-hidden flex justify-center items-center bg-white/10"
                    initial={{ x: direction * 100, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: -direction * 100, opacity: 0 }}
                    transition={{ duration: 0.5, ease: "easeInOut" }}
                  >
                    <img
                      src={mainImage}
                      alt="MenuFy Preview"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>
                </div>
              </div>

              {/* Menu Section */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 p-4">
                {menuItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-black/5 rounded-xl p-4 backdrop-blur-sm group hover:bg-black/20 transition-all flex flex-col items-center text-center"
                    onMouseEnter={() => handleHover(item.image)}
                  >
                    <div className="w-40 h-40 relative flex justify-center items-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover rounded-full" // Changer de rounded-lg à rounded-full
                      />
                    </div>

                    <div className="mt-4">
                      <p className="text-sm font-medium text-white">
                        {item.name}
                      </p>
                      <p className="text-sm text-white">{item.price}</p>
                    </div>
                  </div>
                ))}
              </div>
              <MyPersonalRecommendations />
             
              {/*<RecommendedSection />*/}
              <SmartRecommendationSection />
              {/* Services Section */}
              <div
                id="services"
                className="py-10 text-center bg-cover bg-center relative mt-1"
              >
                <div className="relative z-10">
                  <h2 className="text-3xl font-semibold text-white mb-16">
                    Our Services
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
                    {services.map((service) => (
                      <div
                        key={service.id}
                        className="bg-black/10 rounded-xl p-4 backdrop-blur-sm flex flex-col items-center text-center"
                      >
                        <div className="w-full h-60 relative flex justify-center items-center cursor-pointer group">
                          <img
                            src={service.image}
                            alt={service.title}
                            className="w-full h-full object-cover rounded-lg"
                          />
                          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-all"></div>
                        </div>

                        <div className="mt-4">
                          <h3 className="text-xl font-semibold text-white">
                            {service.title}
                          </h3>
                          <p className="text-sm text-white">
                            {service.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* About Us Section */}
              <div
                id="aboutus"
                className="py-10 text-center bg-cover bg-center relative mt-1"
              >
                {/* Retirer la ligne suivante pour supprimer le fond flou */}
                {/* <div className="absolute inset-0 bg-black/40 backdrop-blur-sm"></div> */}

                <div className="relative z-10">
                  <h2 className="text-3xl font-semibold text-white mb-16">
                    About Us
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 p-8">
                    {/* Information sur l'entreprise */}
                    <div className="bg-black/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col items-center text-center transition-all hover:bg-black/20">
                      <div className="mb-4">
                        <FontAwesomeIcon
                          icon={faBook}
                          className="h-8 w-8 text-white mb-4"
                        />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Our Story
                      </h3>
                      <p className="text-sm text-white">
                        We are dedicated to providing the best meal kits, custom
                        meal plans, and healthy food options. Our goal is to
                        make cooking easy and enjoyable for everyone.
                      </p>
                    </div>

                    {/* Image d'illustration */}
                    <div className="bg-black/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col items-center text-center transition-all hover:bg-black/20">
                      <div className="mb-4">
                        <FontAwesomeIcon
                          icon={faBullhorn}
                          className="h-8 w-8 text-white mb-4"
                        />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Our Mission
                      </h3>
                      <p className="text-sm text-white">
                        Our mission is to create healthy, personalized meals for
                        every customer, catering to dietary needs and
                        preferences while focusing on quality and
                        sustainability.
                      </p>
                    </div>

                    {/* New Section: Our Values */}
                    <div className="bg-black/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col items-center text-center transition-all hover:bg-black/20">
                      <div className="mb-4">
                        <FontAwesomeIcon
                          icon={faHandshake}
                          className="h-8 w-8 text-white mb-4"
                        />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Our Values
                      </h3>
                      <p className="text-sm text-white">
                        We believe in integrity, customer satisfaction, and
                        promoting sustainability in every meal we offer. Our
                        values guide us to serve you the best food experiences.
                      </p>
                    </div>

                    {/* New Section: Our Team */}
                    <div className="bg-black/10 rounded-2xl p-6 backdrop-blur-sm flex flex-col items-center text-center transition-all hover:bg-black/20">
                      <div className="mb-4">
                        <FontAwesomeIcon
                          icon={faUsers}
                          className="h-8 w-8 text-white mb-4"
                        />
                      </div>
                      <h3 className="text-xl font-semibold text-white mb-4">
                        Our Team
                      </h3>
                      <p className="text-sm text-white">
                        Our team consists of talented chefs, nutritionists, and
                        customer service experts working together to provide you
                        with the finest food experience possible.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              {/* Contact Section */}
              <div
                id="contact"
                className="py-10 text-center bg-cover bg-center relative mt-1"
              >
                <div className="relative z-10">
                  <h2 className="text-3xl font-semibold text-white mb-16">
                    Contact Us
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <div className="bg-black/10 rounded-xl p-25 backdrop-blur-sm flex flex-col items-center text-center">
                      <h3 className="text-xl font-semibold text-white mb-6">
                        Our Contact Information
                      </h3>
                      <div className="space-y-4">
                        <p className="text-sm text-white">
                          Email:{" "}
                          <span className="font-semibold">
                            info@themenufy.com
                          </span>
                        </p>
                        <p className="text-sm text-white">
                          Phone:{" "}
                          <span className="font-semibold">+1 514 803 3030</span>
                        </p>
                        <p className="text-sm text-white">
                          Address:{" "}
                          <span className="font-semibold">
                            Laval , Quebec, Canada H7T0B2
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-black/10 rounded-xl p-6 backdrop-blur-sm flex flex-col items-center text-center">
                      <h3 className="text-xl font-semibold text-white mb-6">
                        Our Location
                      </h3>
                      <div className="h-60 bg-gray-300 rounded-xl mb-6">
                        <div
                          ref={mapContainerRef}
                          className="w-full h-full"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
    </PageLayout>
  );
};

export default LandingPage;
