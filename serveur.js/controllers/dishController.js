const Dish = require("../models/Dish");

exports.getAllDishes = async (req, res) => {
  try {
    const dishes = await Dish.find({ isActive: true }); // Changé de availability à isActive
    res.status(200).json(dishes);
  } catch (error) {
    console.error("Error fetching dishes:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des plats" });
  }
};

exports.getDishById = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);
    if (!dish) {
      return res.status(404).json({ message: "Plat non trouvé" });
    }
    res.status(200).json(dish);
  } catch (error) {
    console.error("Error fetching dish:", error);
    res.status(500).json({ message: "Erreur lors de la récupération du plat" });
  }
};

exports.getDishesByEventType = async (req, res) => {
  try {
    const { eventType } = req.params;
    const dishes = await Dish.find({ 
      recommendedEvents: eventType,
      availability: true 
    });
    res.status(200).json(dishes);
  } catch (error) {
    console.error("Error fetching dishes by event type:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des plats" });
  }
};

exports.createDish = async (req, res) => {
  try {
    const newDish = new Dish(req.body);
    const savedDish = await newDish.save();
    res.status(201).json(savedDish);
  } catch (error) {
    console.error("Error creating dish:", error);
    res.status(400).json({ message: "Erreur lors de la création du plat", error: error.message });
  }
};