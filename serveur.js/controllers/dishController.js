const Dish = require("../models/Dish");
const User = require("../models/User");
const EventType = require("../models/EventType");

exports.getAllDishes = async (req, res) => {
  try {
    // Option to get all dishes or only user's dishes
    const query = req.user?.isAdmin 
      ? { availability: true } 
      : { 
          availability: true,
          $or: [
            { createdBy: req.user?.id },
            { isPublic: true }
          ]
        };

    const dishes = await Dish.find(query)
      .populate('createdBy', 'name email') // Show creator info
      .populate('recommendedEvents', 'name'); // Show event type names

    res.status(200).json({
      success: true,
      count: dishes.length,
      data: dishes
    });
  } catch (error) {
    console.error("Error fetching dishes:", error);
    res.status(500).json({ 
      success: false,
      message: "Erreur lors de la récupération des plats",
      error: error.message 
    });
  }
};

exports.getDishById = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('recommendedEvents', 'name description');

    if (!dish) {
      return res.status(404).json({ 
        success: false,
        message: "Plat non trouvé" 
      });
    }

    // Check if user can access this dish (creator or public)
    if (!dish.isPublic && dish.createdBy._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à accéder à ce plat"
      });
    }

    res.status(200).json({
      success: true,
      data: dish
    });
  } catch (error) {
    console.error("Error fetching dish:", error);
    res.status(500).json({ 
      success: false,
      message: "Erreur lors de la récupération du plat",
      error: error.message 
    });
  }
};

exports.getDishesByEventType = async (req, res) => {
  try {
    const { eventType } = req.params;

    // Verify event type exists
    const eventTypeExists = await EventType.findById(eventType);
    if (!eventTypeExists) {
      return res.status(404).json({
        success: false,
        message: "Type d'événement non trouvé"
      });
    }

    const query = {
      recommendedEvents: eventType,
      availability: true,
      $or: [
        { createdBy: req.user?.id },
        { isPublic: true }
      ]
    };

    const dishes = await Dish.find(query)
      .populate('createdBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: dishes.length,
      eventType: eventTypeExists.name,
      data: dishes
    });
  } catch (error) {
    console.error("Error fetching dishes by event type:", error);
    res.status(500).json({ 
      success: false,
      message: "Erreur lors de la récupération des plats",
      error: error.message 
    });
  }
};

exports.createDish = async (req, res) => {
  try {
    // Add creator and default values
    const dishData = {
      ...req.body,
      createdBy: req.user.id,
      availability: req.body.availability !== undefined ? req.body.availability : true,
      isPublic: req.body.isPublic !== undefined ? req.body.isPublic : false
    };

    const newDish = new Dish(dishData);
    const savedDish = await newDish.save();

    // Update user's dishes references
    await User.findByIdAndUpdate(req.user.id, {
      $push: { dishes: savedDish._id }
    });

    res.status(201).json({
      success: true,
      message: "Plat créé avec succès",
      data: savedDish
    });
  } catch (error) {
    console.error("Error creating dish:", error);
    res.status(400).json({ 
      success: false,
      message: "Erreur lors de la création du plat", 
      error: error.message 
    });
  }
};

exports.updateDish = async (req, res) => {
  try {
    // First find the dish to verify ownership
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Plat non trouvé"
      });
    }

    // Check if user is creator or admin
    if (dish.createdBy.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à modifier ce plat"
      });
    }

    const updatedDish = await Dish.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: "Plat mis à jour avec succès",
      data: updatedDish
    });
  } catch (error) {
    console.error("Error updating dish:", error);
    res.status(400).json({
      success: false,
      message: "Erreur lors de la mise à jour du plat",
      error: error.message
    });
  }
};

exports.deleteDish = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Plat non trouvé"
      });
    }

    // Check if user is creator or admin
    if (dish.createdBy.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à supprimer ce plat"
      });
    }

    await Dish.deleteOne({ _id: req.params.id });

    // Remove reference from user's dishes
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { dishes: req.params.id }
    });

    res.status(200).json({
      success: true,
      message: "Plat supprimé avec succès"
    });
  } catch (error) {
    console.error("Error deleting dish:", error);
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du plat",
      error: error.message
    });
  }
};

exports.toggleDishAvailability = async (req, res) => {
  try {
    const dish = await Dish.findById(req.params.id);

    if (!dish) {
      return res.status(404).json({
        success: false,
        message: "Plat non trouvé"
      });
    }

    // Check if user is creator or admin
    if (dish.createdBy.toString() !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({
        success: false,
        message: "Non autorisé à modifier ce plat"
      });
    }

    const updatedDish = await Dish.findByIdAndUpdate(
      req.params.id,
      { availability: !dish.availability },
      { new: true }
    );

    res.status(200).json({
      success: true,
      message: `Disponibilité du plat mise à jour (${updatedDish.availability ? 'Disponible' : 'Indisponible'})`,
      data: updatedDish
    });
  } catch (error) {
    console.error("Error toggling dish availability:", error);
    res.status(400).json({
      success: false,
      message: "Erreur lors de la modification de la disponibilité",
      error: error.message
    });
  }
};