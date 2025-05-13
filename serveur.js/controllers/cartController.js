const Cart = require('../models/Cart');
const Dish = require('../models/Dish');

// Helper pour valider les personnalisations
const validateCustomizations = (dish, customizations) => {
  const errors = [];
  
  if (!dish.customizationOptions) return errors;

  Object.entries(customizations).forEach(([optionName, selectedOptionName]) => {
    const option = dish.customizationOptions.find(opt => opt.name === optionName);
    if (!option) {
      errors.push(`Option "${optionName}" non disponible`);
      return;
    }
    
    const selectedOption = option.options.find(opt => opt.name === selectedOptionName);
    if (!selectedOption) {
      errors.push(`Choix "${selectedOptionName}" invalide pour ${optionName}`);
    }
  });
  
  return errors;
};

// Middleware pour extraire le sessionId
const getSessionId = (req) => {
  return req.headers['x-session-id'] || req.body.sessionId || req.query.sessionId;
};

exports.addItem = async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { dishId, quantity = 1, customizations = {}, specialInstructions = '' } = req.body;

    // Validation
    if (!sessionId || !dishId) {
      return res.status(400).json({ 
        success: false,
        message: 'sessionId et dishId sont requis' 
      });
    }

    const dish = await Dish.findById(dishId);
    if (!dish || !dish.isActive) {
      return res.status(404).json({ 
        success: false,
        message: 'Plat non disponible' 
      });
    }

    // Validation des personnalisations
    const customizationErrors = validateCustomizations(dish, customizations);
    if (customizationErrors.length > 0) {
      return res.status(400).json({
        success: false,
        message: customizationErrors.join(', ')
      });
    }

    // Préparation des personnalisations
    const selectedCustomizations = Object.entries(customizations).map(([optionName, selectedOptionName]) => {
      const option = dish.customizationOptions.find(opt => opt.name === optionName);
      const selectedOption = option.options.find(opt => opt.name === selectedOptionName);
      
      return {
        optionName,
        selectedOption: {
          name: selectedOption.name,
          price: selectedOption.price || 0
        }
      };
    });

    // Création ou mise à jour de l'article
    let cartItem = await Cart.findOneAndUpdate(
      { sessionId, dish: dishId },
      { 
        quantity,
        selectedCustomizations,
        specialInstructions,
        $setOnInsert: { addedAt: new Date() }
      },
      { 
        upsert: true,
        new: true,
        runValidators: true 
      }
    ).populate('dish');

    res.status(200).json({
      success: true,
      data: cartItem
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.addEventMenu = async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { dishes, eventDetails } = req.body;

    if (!sessionId || !dishes || !eventDetails?.eventType) {
      return res.status(400).json({
        success: false,
        message: 'Données requises manquantes'
      });
    }

    // Suppression des anciens articles pour cet événement
    await Cart.deleteMany({ sessionId, eventType: eventDetails.eventType });

    // Validation et création des articles
    const cartItems = await Promise.all(dishes.map(async item => {
      const dish = await Dish.findById(item.dishId);
      if (!dish || !dish.isActive) {
        throw new Error(`Plat ${item.dishId} non disponible`);
      }

      const errors = validateCustomizations(dish, item.customizations || {});
      if (errors.length > 0) throw new Error(errors.join(', '));

      const selectedCustomizations = item.customizations ? 
        Object.entries(item.customizations).map(([optionName, selectedOptionName]) => {
          const option = dish.customizationOptions.find(opt => opt.name === optionName);
          const selectedOption = option.options.find(opt => opt.name === selectedOptionName);
          return {
            optionName,
            selectedOption: {
              name: selectedOption.name,
              price: selectedOption.price || 0
            }
          };
        }) : [];

      return await Cart.create({
        sessionId,
        dish: item.dishId,
        quantity: item.quantity || 1,
        selectedCustomizations,
        specialInstructions: item.specialInstructions || '',
        ...eventDetails
      });
    }));

    const populatedItems = await Cart.find({ 
      _id: { $in: cartItems.map(item => item._id) } 
    }).populate('dish');

    res.status(200).json({
      success: true,
      data: populatedItems
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.getCart = async (req, res) => {
  try {
    const sessionId = getSessionId(req);

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId est requis'
      });
    }

    const cartItems = await Cart.find({ sessionId })
      .populate({
        path: 'dish',
        match: { isActive: true }
      })
      .sort({ addedAt: -1 });

    // Filtre les plats désactivés
    const validItems = cartItems.filter(item => item.dish !== null);

    res.json({
      success: true,
      data: validItems
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur'
    });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { id } = req.params;
    const { quantity, customizations, specialInstructions } = req.body;

    const cartItem = await Cart.findOne({ _id: id, sessionId }).populate('dish');
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    // Mise à jour de la quantité
    if (quantity !== undefined) {
      cartItem.quantity = Math.max(1, quantity);
    }

    // Mise à jour des personnalisations
    if (customizations) {
      const errors = validateCustomizations(cartItem.dish, customizations);
      if (errors.length > 0) {
        return res.status(400).json({
          success: false,
          message: errors.join(', ')
        });
      }

      cartItem.selectedCustomizations = Object.entries(customizations).map(([optionName, selectedOptionName]) => {
        const option = cartItem.dish.customizationOptions.find(opt => opt.name === optionName);
        const selectedOption = option.options.find(opt => opt.name === selectedOptionName);
        return {
          optionName,
          selectedOption: {
            name: selectedOption.name,
            price: selectedOption.price || 0
          }
        };
      });
    }

    if (specialInstructions !== undefined) {
      cartItem.specialInstructions = specialInstructions;
    }

    await cartItem.save();
    const updatedItem = await Cart.findById(id).populate('dish');

    res.json({
      success: true,
      data: updatedItem
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const sessionId = getSessionId(req);
    const { id } = req.params;

    const cartItem = await Cart.findOneAndDelete({ _id: id, sessionId });
    if (!cartItem) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    res.json({
      success: true,
      data: { id }
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const sessionId = getSessionId(req);

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        message: 'sessionId est requis'
      });
    }

    const result = await Cart.deleteMany({ sessionId });

    res.json({
      success: true,
      data: { deletedCount: result.deletedCount }
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Tâche de nettoyage programmée
setInterval(async () => {
  try {
    const result = await Cart.cleanExpired();
    console.log(`Nettoyage panier: ${result.deletedCount} articles expirés supprimés`);
  } catch (err) {
    console.error('Erreur nettoyage panier:', err);
  }
}, 24 * 60 * 60 * 1000); // Tous les jours