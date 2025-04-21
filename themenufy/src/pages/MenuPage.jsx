import React, { useState } from "react";
import { Link } from "react-router-dom";
import BlurContainer from "../components/blurContainer";
import Button from "../components/button";
const MenuPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const menuItems = [
    {
      id: 1,
      name: "Spaghetti Carbonara",
      category: "Italian",
      price: 12.99,
      image: "1.png",
    },
    {
      id: 2,
      name: "Margherita Pizza",
      category: "Italian",
      price: 10.99,
      image: "pizzabg.jpg",
    },
    {
      id: 3,
      name: "Chicken Caesar Salad",
      category: "Salad",
      price: 8.99,
      image: "/Healthy.jpg",
    },
    {
      id: 4,
      name: "Sushi Rolls",
      category: "Japanese",
      price: 14.99,
      image: "/Detailed.jpg",
    },
    {
      id: 5,
      name: "Vegan Burrito",
      category: "Mexican",
      price: 11.99,
      image: "register2.jpg",
    },
    {
      id: 6,
      name: "Beef Burger",
      category: "Burgers",
      price: 13.99,
      image: "/register1.jpg",
    },
  ];

  const categories = [
    "All",
    "Italian",
    "Salad",
    "Japanese",
    "Mexican",
    "Burgers",
  ];

  const filteredMenu =
    selectedCategory === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: "url('/bg.jpg')",
          boxShadow: "inset 0 0 0 2000px rgba(0, 0, 0, 0.3)",
        }}
      />
      <div className="relative min-h-screen flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-16">
        <div className="w-full max-w-7xl pt-8">
          <BlurContainer
            blur="xl"
            opacity={50}
            padding={8}
            rounded="2xl"
            className="w-full mx-auto p-6"
          >
            <div className="container mx-auto px-6 py-8">
              <h1 className="text-3xl md:text-5xl font-bold text-center text-white">
                Our Menu
              </h1>

              {/* Categories */}
              <div className="flex justify-center space-x-6 mb-10 mt-10">
                {categories.map((category) => (
                  <Button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    selected={selectedCategory === category} // Pass `true` if this button is selected
                  >
                    {category}
                  </Button>
                ))}
              </div>

              {/* Menu Items */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-12">
                {filteredMenu.map((item) => (
                  <div
                    key={item.id}
                    className="bg-black/10 rounded-xl p-4 backdrop-blur-sm group hover:bg-black/20 transition-all flex flex-col items-center text-center"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-64 object-cover rounded-t-lg"
                    />
                    <div className="p-6 flex flex-col justify-between h-full">
                      <div>
                        <h2 className="text-3xl font-semibold text-white">
                          {item.name}
                        </h2>
                        <p className="text-lg text-white mb-2">
                          {item.category}
                        </p>
                        <p className="text-xl font-bold text-[#FA8072] mb-4">
                          ${item.price}
                        </p>
                      </div>
                      <Link
                        to={`/customize/${item.id}`}
                        className="bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-3 px-6 rounded-full transition-all mt-auto"
                      >
                        Customize Now
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </BlurContainer>
        </div>
      </div>
    </div>
  );
};

export default MenuPage;
