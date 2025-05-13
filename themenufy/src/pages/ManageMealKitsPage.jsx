import React, { useState } from "react";

const ManageMealKitsPage = () => {
  const [mealKits, setMealKits] = useState([
    {
      id: 1,
      name: "Vegan Delight",
      ingredients: "Quinoa, Avocado, Cherry Tomatoes, Olive Oil",
      price: 12.99,
      image: "/login1.jpg" // Image locale
    },
    {
      id: 2,
      name: "Chicken Supreme",
      ingredients: "Chicken Breast, Rice, Broccoli, Spices",
      price: 14.99,
      image: "/login1.jpg" // Image locale
    },
    {
      id: 3,
      name: "Mediterranean Feast",
      ingredients: "Lamb, Couscous, Feta Cheese, Greek Olives",
      price: 16.99,
      image: "/login1.jpg" // Image locale
    }
  ]);

  const [newKit, setNewKit] = useState({ name: "", ingredients: "", price: 0, image: "" });

  const handleAddMealKit = () => {
    const newMealKit = {
      ...newKit,
      id: mealKits.length + 1,
      image: "/login1.jpg" // Image locale
    };
    setMealKits([...mealKits, newMealKit]);
    setNewKit({ name: "", ingredients: "", price: 0, image: "" });
  };

  return (
    <div className="container mx-auto px-6 py-8 bg-white">
      <h1 className="text-4xl font-bold text-center mb-8">Manage Meal Kits</h1>
      
      {/* Add New Meal Kit */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Add New Meal Kit</h2>
        <input
          type="text"
          placeholder="Name"
          className="px-4 py-2 mb-2 w-full"
          value={newKit.name}
          onChange={(e) => setNewKit({ ...newKit, name: e.target.value })}
        />
        <textarea
          placeholder="Ingredients"
          className="px-4 py-2 mb-2 w-full"
          value={newKit.ingredients}
          onChange={(e) => setNewKit({ ...newKit, ingredients: e.target.value })}
        />
        <input
          type="number"
          placeholder="Price"
          className="px-4 py-2 mb-2 w-full"
          value={newKit.price}
          onChange={(e) => setNewKit({ ...newKit, price: parseFloat(e.target.value) })}
        />
        <input
          type="text"
          placeholder="Image URL"
          className="px-4 py-2 mb-2 w-full"
          value={newKit.image}
          onChange={(e) => setNewKit({ ...newKit, image: e.target.value })}
        />
        <button
          onClick={handleAddMealKit}
          className="mt-4 px-6 py-2 bg-blue-500 text-white rounded"
        >
          Add Meal Kit
        </button>
      </div>

      {/* Meal Kits List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {mealKits.map((kit) => (
          <div key={kit.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
            <img src={kit.image} alt={kit.name} className="w-full h-56 object-cover" />
            <div className="p-4">
              <h2 className="text-2xl font-semibold">{kit.name}</h2>
              <p className="text-gray-600 mt-2">{kit.ingredients}</p>
              <p className="text-xl font-bold text-[#FA8072] mt-4">${kit.price}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManageMealKitsPage;
