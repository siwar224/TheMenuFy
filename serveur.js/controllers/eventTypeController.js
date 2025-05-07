const EventType = require("../models/EventType");

exports.getAllEventTypes = async (req, res) => {
  try {
    const eventTypes = await EventType.find();
    
    // Vérification supplémentaire pour s'assurer que nous renvoyons un tableau
    res.status(200).json(Array.isArray(eventTypes) ? eventTypes : []);
    
    // Ajouter un log pour le débogage
    console.log(`Fetched ${eventTypes.length} event types from the database`);
  } catch (error) {
    console.error("Error fetching event types:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des types d'événements" });
  }
};

exports.getEventTypeById = async (req, res) => {
  try {
    const eventType = await EventType.findById(req.params.id);
    if (!eventType) {
      return res.status(404).json({ message: "Type d'événement non trouvé" });
    }
    res.status(200).json(eventType);
  } catch (error) {
    console.error("Error fetching event type:", error);
    res.status(500).json({ message: "Erreur lors de la récupération du type d'événement" });
  }
};

exports.createEventType = async (req, res) => {
  try {
    const newEventType = new EventType(req.body);
    const savedEventType = await newEventType.save();
    res.status(201).json(savedEventType);
  } catch (error) {
    console.error("Error creating event type:", error);
    res.status(400).json({ message: "Erreur lors de la création du type d'événement", error: error.message });
  }
};