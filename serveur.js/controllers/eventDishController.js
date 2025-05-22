const EventDish = require("../models/eventDish");
const Event = require("../models/Event");

// ✅ Suggérer des plats en fonction du thème et des préférences alimentaires
// 1. Suggérer des plats en fonction du thème ou du type d'événement
const suggestDishesForEvent = async (req, res) => {
  try {
    const { type, theme } = req.body;

    // On cherche des plats qui correspondent au type ou au thème
    const suggestedDishes = await EventDish.find({
      $or: [
        { theme: theme },
        { type: type }
      ]
    });

    res.status(200).json(suggestedDishes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suggestion des plats" });
  }
};


// ✅ Ajouter un plat à un événement
const addDishToEvent = async (req, res) => {
  try {
    const { eventId } = req.params;
    const { dishId } = req.body;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Événement non trouvé" });
    }

    const dish = await EventDish.findById(dishId);
    if (!dish) {
      return res.status(404).json({ message: "Plat non trouvé" });
    }

    // Ajouter le plat à l'événement (si pas déjà ajouté)
    if (event.dishes.includes(dishId)) {
      return res.status(400).json({ message: "Plat déjà ajouté à cet événement" });
    }

    event.dishes.push(dishId);
    await event.save();

    res.status(200).json({ message: "Plat ajouté à l'événement avec succès", event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de l'ajout du plat à l'événement" });
  }
};

// ✅ Supprimer un plat d'un événement
const removeDishFromEvent = async (req, res) => {
  try {
    const { eventId, dishId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Événement non trouvé" });
    }

    // Vérifier si le plat existe déjà dans l'événement
    if (!event.dishes.includes(dishId)) {
      return res.status(404).json({ message: "Plat non trouvé dans cet événement" });
    }

    // Retirer le plat de l'événement
    event.dishes = event.dishes.filter(dish => dish.toString() !== dishId);
    await event.save();

    res.status(200).json({ message: "Plat supprimé de l'événement avec succès", event });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors de la suppression du plat de l'événement" });
  }
};

// ✅ CRUD supplémentaires si tu veux gérer manuellement les plats
const createEventDish = async (req, res) => {
  try {
    const newDish = new EventDish(req.body);
    const savedDish = await newDish.save();
    res.status(201).json(savedDish);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getAllEventDishes = async (req, res) => {
  try {
    const dishes = await EventDish.find();
    res.status(200).json(dishes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getEventDishById = async (req, res) => {
  try {
    const dish = await EventDish.findById(req.params.id);
    if (!dish) return res.status(404).json({ message: "Plat non trouvé" });
    res.status(200).json(dish);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateEventDish = async (req, res) => {
  try {
    const updatedDish = await EventDish.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json(updatedDish);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteEventDish = async (req, res) => {
  try {
    await EventDish.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Plat supprimé avec succès" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Export
module.exports = {
  suggestDishesForEvent,
  createEventDish,
  getAllEventDishes,
  getEventDishById,
  updateEventDish,
  deleteEventDish,
  addDishToEvent,   // Ajout de la fonction d'ajout de plat à l'événement
  removeDishFromEvent // Ajout de la fonction de suppression de plat de l'événement
};
