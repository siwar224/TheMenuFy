import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import PageLayout from "../components/PageLayout";

const CustomizePage = () => {
  const { id } = useParams();
  const [dish, setDish] = useState(null);
  const [customizations, setCustomizations] = useState({
    cheese: false,
    extraSauce: false,
    spicy: false,
    portionSize: 1,
    comments: "",
  });

  useEffect(() => {
    const menuItems = [
      { id: 1, name: "Spaghetti Carbonara", category: "Italian", price: 12.99, image: "1.png" },
      { id: 2, name: "Margherita Pizza", category: "Italian", price: 10.99, image: "pizzabg.jpg" },
      { id: 3, name: "Chicken Caesar Salad", category: "Salad", price: 8.99, image: "/Healthy.jpg" },
      { id: 4, name: "Sushi Rolls", category: "Japanese", price: 14.99, image: "/Detailed.jpg" },
      { id: 5, name: "Vegan Burrito", category: "Mexican", price: 11.99, image: "register2.jpg" },
      { id: 6, name: "Beef Burger", category: "Burgers", price: 13.99, image: "/register1.jpg" },
    ];

    const selectedDish = menuItems.find(item => item.id === parseInt(id));
    setDish(selectedDish);

    const saved = localStorage.getItem(`customizations-${id}`);
    if (saved) {
      setCustomizations(JSON.parse(saved));
    }
  }, [id]);

  const handleCustomizationChange = (event) => {
    const { name, value, type, checked } = event.target;
    const newState = {
      ...customizations,
      [name]: type === "checkbox" ? checked : value,
    };
    setCustomizations(newState);
    localStorage.setItem(`customizations-${id}`, JSON.stringify(newState));
  };

  const handleSave = () => {
    alert("Customization saved!");
    // redirect logic here if needed
  };

  if (!dish) return <div>Loading...</div>;

  return (
    <PageLayout>

        <div className="container mx-auto px-6 py-8">
          <h1 className="text-4xl font-bold text-center text-gray-900 mb-8">Customize Your Dish</h1>

          <div className="flex justify-center mb-6">
            <img
              src={`/${dish.image}`}
              alt={dish.name}
              className="w-full h-64 object-cover rounded-lg shadow-xl transition-transform transform hover:scale-105 duration-300"
            />
          </div>

          <h2 className="text-2xl font-semibold text-gray-800 mb-4">{dish.name}</h2>
          <p className="text-gray-600 mb-4">Category: {dish.category}</p>
          <p className="text-xl font-bold text-[#FA8072] mb-6">${dish.price}</p>

          {/* Customization Options */}
          <div className="space-y-6">
            <h3 className="text-xl text-gray-800">Choose Add-ons:</h3>
            <div className="grid grid-cols-2 gap-4">
              {["cheese", "extraSauce", "spicy"].map(option => (
                <label key={option} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    name={option}
                    checked={customizations[option]}
                    onChange={handleCustomizationChange}
                    className="text-[#FA8072]"
                  />
                  <span className="text-gray-800 capitalize">{option.replace(/([A-Z])/g, " $1")}</span>
                </label>
              ))}
            </div>

            <div>
              <h3 className="text-xl text-gray-800">Select Portion Size:</h3>
              <input
                type="range"
                name="portionSize"
                min="1"
                max="5"
                value={customizations.portionSize}
                onChange={handleCustomizationChange}
                className="w-full"
              />
              <div className="flex justify-between text-gray-600">
                <span>Small</span>
                <span>Large</span>
              </div>
              <p className="text-gray-700 mt-2 text-sm">
                Selected: {["XS", "S", "M", "L", "XL"][customizations.portionSize - 1]}
              </p>
            </div>

            <div>
              <h3 className="text-xl text-gray-800">Special Instructions:</h3>
              <textarea
                name="comments"
                value={customizations.comments}
                onChange={handleCustomizationChange}
                className="w-full p-4 border rounded-lg text-gray-600"
                rows="4"
                placeholder="Any special requests or instructions?"
              />
            </div>
          </div>

          <div className="mt-8 text-center">
            <button
              onClick={handleSave}
              className="px-8 py-3 bg-[#FA8072] text-white rounded-lg hover:bg-[#FA8072]/80 transition duration-300 shadow-lg transform hover:scale-105"
            >
              Save Customization
            </button>
          </div>
        </div>

    </PageLayout>
  );
};

export default CustomizePage;
