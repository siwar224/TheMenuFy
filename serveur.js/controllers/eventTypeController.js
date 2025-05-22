const EventType = require("../models/EventType");
const User = require("../models/User");

exports.getAllEventTypes = async (req, res) => {
  try {
    // Option 1: Get all event types
    // const eventTypes = await EventType.find();
    
    // Option 2: Get only event types created by the current user
    const eventTypes = await EventType.find({ createdBy: req.user.id });
    
    // Additional verification to ensure we return an array
    res.status(200).json(Array.isArray(eventTypes) ? eventTypes : []);
    
    // Debug log
    console.log(`Fetched ${eventTypes.length} event types from the database`);
  } catch (error) {
    console.error("Error fetching event types:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des types d'événements" });
  }
};

exports.getEventTypeById = async (req, res) => {
  try {
    const eventType = await EventType.findOne({ 
      _id: req.params.id,
      createdBy: req.user.id // Ensure the event type belongs to the current user
    });
    
    if (!eventType) {
      return res.status(404).json({ 
        message: "Type d'événement non trouvé ou vous n'avez pas l'autorisation d'y accéder" 
      });
    }
    
    res.status(200).json(eventType);
  } catch (error) {
    console.error("Error fetching event type:", error);
    res.status(500).json({ message: "Erreur lors de la récupération du type d'événement" });
  }
};

exports.createEventType = async (req, res) => {
  try {
    // Add the current user as the creator
    const eventTypeData = {
      ...req.body,
      createdBy: req.user.id
    };
    
    const newEventType = new EventType(eventTypeData);
    const savedEventType = await newEventType.save();
    
    // Update the user's document to reference this event type
    await User.findByIdAndUpdate(req.user.id, {
      $push: { eventTypes: savedEventType._id }
    });
    
    res.status(201).json(savedEventType);
  } catch (error) {
    console.error("Error creating event type:", error);
    res.status(400).json({ 
      message: "Erreur lors de la création du type d'événement", 
      error: error.message 
    });
  }
};

exports.updateEventType = async (req, res) => {
  try {
    const updatedEventType = await EventType.findOneAndUpdate(
      { 
        _id: req.params.id,
        createdBy: req.user.id // Only allow update if user is the creator
      },
      req.body,
      { new: true }
    );
    
    if (!updatedEventType) {
      return res.status(404).json({ 
        message: "Type d'événement non trouvé ou vous n'avez pas l'autorisation de le modifier" 
      });
    }
    
    res.status(200).json(updatedEventType);
  } catch (error) {
    console.error("Error updating event type:", error);
    res.status(400).json({ 
      message: "Erreur lors de la mise à jour du type d'événement",
      error: error.message
    });
  }
};

exports.deleteEventType = async (req, res) => {
  try {
    // First find the event to verify ownership
    const eventType = await EventType.findOne({
      _id: req.params.id,
      createdBy: req.user.id
    });
    
    if (!eventType) {
      return res.status(404).json({ 
        message: "Type d'événement non trouvé ou vous n'avez pas l'autorisation de le supprimer" 
      });
    }
    
    // Delete the event type
    await EventType.deleteOne({ _id: req.params.id });
    
    // Remove reference from user's document
    await User.findByIdAndUpdate(req.user.id, {
      $pull: { eventTypes: req.params.id }
    });
    
    res.status(200).json({ message: "Type d'événement supprimé avec succès" });
  } catch (error) {
    console.error("Error deleting event type:", error);
    res.status(500).json({ 
      message: "Erreur lors de la suppression du type d'événement",
      error: error.message
    });
  }
};