const Event = require('../models/Event');
const EventDish = require('../models/eventDish');
const mongoose = require("mongoose");


// Fonction pour calculer le prix total d'un événement
async function calculateEventPrice(guests, dishIds) {
  try {
    // Récupérer les plats avec leurs prix par invité
    const dishes = await EventDish.find({ _id: { $in: dishIds } });
    
    // Calculer la somme des prix par invité pour tous les plats
    const totalPricePerGuest = dishes.reduce((sum, dish) => {
      return sum + (dish.pricePerGuest || 0);
    }, 0);
    
    // Calculer le prix total
    const totalPrice = guests * totalPricePerGuest;
    
    return totalPrice;
  } catch (error) {
    console.error('Error calculating event price:', error);
    throw error;
  }
}
// Créer un événement
// Modifier la fonction createEvent
exports.createEvent = async (req, res) => {
  try {
    const { 
      type, date, guests, goal, location, duration, 
      guestType, dietaryPreferences, theme, budget,
      guestsDetails, servicesRequested, specialRequests,
      dishes
    } = req.body;

    if (!Array.isArray(dishes)) {
      return res.status(400).json({ message: 'dishes doit être un tableau' });
    }

    const dishIds = dishes.map(item => item.dish);
    const invalidIds = dishIds.some(id => !mongoose.isValidObjectId(id));

    if (invalidIds) {
      return res.status(400).json({ message: 'Format ID de plat invalide' });
    }

    // Vérifier que les plats existent
    const existingDishes = await EventDish.find({ _id: { $in: dishIds } });
    if (existingDishes.length !== dishIds.length) {
      return res.status(400).json({ message: 'Certains plats sont invalides' });
    }

    const validatedDishes = dishes.map(item => {
      return {
        dish: item.dish,
        customizations: {
          excludedIngredients: Array.isArray(item.customizations?.excludedIngredients) 
            ? item.customizations.excludedIngredients 
            : [],
          specialRequests: typeof item.customizations?.specialRequests === 'string'
            ? item.customizations.specialRequests
            : '',
          quantity: item.customizations?.quantity || guests
        }
      };
    });

    // Calculer le prix total
    const price = await calculateEventPrice(guests, dishIds);

    const newEvent = new Event({
      type,
      date,
      guests,
      price,
      userId: req.user.id,
      goal,
      location,
      duration,
      guestType,
      dietaryPreferences,
      theme,
      budget,
      guestsDetails,
      servicesRequested,
      specialRequests,
      dishes: validatedDishes
    });

    const savedEvent = await newEvent.save();

    // Peupler les détails des plats
    const populatedEvent = {
      ...savedEvent.toObject(),
      dishes: await Promise.all(savedEvent.dishes.map(async (item) => {
        const dishDetails = await EventDish.findById(item.dish);
        return {
          ...item,
          dish: dishDetails || item.dish
        };
      }))
    };

    return res.status(201).json({
      message: 'Événement créé avec succès',
      event: populatedEvent
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message
    });
  }
};

// Modifier la fonction updateEvent
exports.updateEvent = async (req, res) => {
  try {
    const { dishes, guests, ...updateData } = req.body;
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }

    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Action non autorisée.' });
    }

    let dishIds = event.dishes.map(d => d.dish);
    let recalculatePrice = false;

    // Mise à jour des plats
    if (dishes) {
      const newDishIds = dishes.map(item => item.dish);
      const validDishes = await EventDish.find({ _id: { $in: newDishIds } });

      const validatedDishes = dishes.map(item => {
        return {
          dish: item.dish,
          customizations: {
            excludedIngredients: Array.isArray(item.customizations?.excludedIngredients) 
              ? item.customizations.excludedIngredients 
              : [],
            specialRequests: typeof item.customizations?.specialRequests === 'string'
              ? item.customizations.specialRequests
              : '',
            quantity: item.customizations?.quantity || guests
          }
        };
      });

      event.dishes = validatedDishes;
      dishIds = newDishIds;
      recalculatePrice = true;
    }

    // Mise à jour du nombre d'invités
    if (guests !== undefined) {
      event.guests = guests;
      recalculatePrice = true;
    }

    // Recalculer le prix si nécessaire
    if (recalculatePrice) {
      event.price = await calculateEventPrice(event.guests, dishIds);
    }

    // Mise à jour des autres champs
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        event[key] = updateData[key];
      }
    });

    const updatedEvent = await event.save();

    const populatedEvent = {
      ...updatedEvent.toObject(),
      dishes: await Promise.all(updatedEvent.dishes.map(async item => {
        const dishDetails = await EventDish.findById(item.dish);
        return {
          ...item,
          dish: dishDetails || item.dish
        };
      }))
    };

    return res.status(200).json({
      message: 'Événement mis à jour avec succès.',
      event: populatedEvent
    });

  } catch (error) {
    console.error('Update error:', error);
    return res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message 
    });
  }
};

// Modifier la fonction addDishToEvent
exports.addDishToEvent = async (req, res) => {
  try {
    const { dishId, customizations = {} } = req.body;
    
    const dish = await EventDish.findById(dishId);
    if (!dish) {
      return res.status(404).json({ message: 'Plat non trouvé.' });
    }

    const event = await Event.findById(req.params.eventId);
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }

    const newDish = {
      dish: dishId,
      customizations: {
        excludedIngredients: Array.isArray(customizations.excludedIngredients)
          ? customizations.excludedIngredients
          : [],
        specialRequests: typeof customizations.specialRequests === 'string'
          ? customizations.specialRequests
          : '',
        quantity: customizations.quantity || event.guests
      }
    };

    event.dishes.push(newDish);
    
    // Recalculer le prix après l'ajout du plat
    const dishIds = event.dishes.map(d => d.dish);
    event.price = await calculateEventPrice(event.guests, dishIds);
    
    await event.save();

    return res.status(200).json({ message: 'Plat ajouté à l\'événement.', event });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

exports.getUserEvents = async (req, res) => {
  try {
    const events = await Event.find({ userId: req.user.id })
      .populate('dishes.dish')
      .sort({ createdAt: -1 });
    
    return res.status(200).json(events);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Récupérer un événement spécifique
exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('dishes.dish');
    
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé' });
    }

    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Non autorisé' });
    }

    return res.status(200).json(event);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Supprimer un événement
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }

    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Action non autorisée.' });
    }

    await Event.deleteOne({ _id: req.params.id });

    return res.status(200).json({ message: 'Événement supprimé avec succès.' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ 
      message: 'Erreur serveur lors de la suppression',
      error: error.message
    });
  }
};

// Supprimer un plat d'un événement
exports.removeDishFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId);
    
    if (!event) {
      return res.status(404).json({ message: 'Événement non trouvé.' });
    }

    if (event.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Action non autorisée.' });
    }

    // Supprimer le plat de la liste
    event.dishes = event.dishes.filter(
      item => item.dish.toString() !== req.params.dishId
    );

    // Recalculer le prix
    const dishIds = event.dishes.map(d => d.dish);
    event.price = await calculateEventPrice(event.guests, dishIds);
    
    await event.save();

    return res.status(200).json({ 
      message: 'Plat retiré de l\'événement.',
      event
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message
    });
  }
};