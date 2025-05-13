import React, { useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import Button from "../components/button";

const MenuPage = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const menuItems = [
    { id: 1, name: "Spaghetti Carbonara", category: "Italian", price: 12.99, image: "1.png" },
    { id: 2, name: "Margherita Pizza", category: "Italian", price: 10.99, image: "pizzabg.jpg" },
    { id: 3, name: "Chicken Caesar Salad", category: "Salad", price: 8.99, image: "/Healthy.jpg" },
    { id: 4, name: "Sushi Rolls", category: "Japanese", price: 14.99, image: "/Detailed.jpg" },
    { id: 5, name: "Vegan Burrito", category: "Mexican", price: 11.99, image: "register2.jpg" },
    { id: 6, name: "Beef Burger", category: "Burgers", price: 13.99, image: "/register1.jpg" },
  ];

  const categories = ["All", "Italian", "Salad", "Japanese", "Mexican", "Burgers"];

  const filteredMenu =
    selectedCategory === "All"
      ? menuItems
      : menuItems.filter((item) => item.category === selectedCategory);

  return (
    <PageLayout title="Our Menu">
      {/* Categories */}
      <div className="flex flex-wrap justify-center gap-4 mb-12 mt-6">
        {categories.map((category) => (
          <Button
            key={category}
            onClick={() => setSelectedCategory(category)}
            selected={selectedCategory === category}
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
            className="bg-white/10 rounded-xl overflow-hidden shadow-lg backdrop-blur-md hover:bg-white/20 transition-all text-white flex flex-col"
          >
            <img src={item.image} alt={item.name} className="w-full h-64 object-cover" />
            <div className="p-6 flex flex-col flex-1 justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{item.name}</h2>
                <p className="text-white/70">{item.category}</p>
                <p className="text-xl font-bold text-[#FA8072]">${item.price}</p>
              </div>
              <Link
                to={`/customize/${item.id}`}
                className="mt-4 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-full transition-all"
              >
                Customize Now
              </Link>
            </div>
          </div>
        ))}
      </div>
    </PageLayout>
  );
};

export default MenuPage;
   