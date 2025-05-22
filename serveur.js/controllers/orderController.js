const Order = require('../models/Order');

// Helper pour calculer le total
const calculateTotal = (items) => {
  return items.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
};

exports.getCart = async (req, res) => {
  try {
    const cart = await Order.findOne({
      userId: req.user.id,
      status: 'pending'
    }).populate('items.dishId', 'name images category');

    if (!cart) {
      return res.status(404).json({
        message: "Panier non trouvé",
        eventDetails: null,
        items: [],
        totalPrice: 0
      });
    }

    // Transformation des items pour le frontend
    const transformedItems = cart.items.map(item => ({
      ...item.toObject(),
      _id: item._id,
      image: item.dishId?.images?.[0] || null,
      dishName: item.dishId?.name || item.name,
      category: item.dishId?.category
    }));

    res.json({
      ...cart.toObject(),
      items: transformedItems
    });
  } catch (error) {
    console.error("Erreur de récupération du panier:", error);
    res.status(500).json({ 
      message: "Erreur serveur",
      error: error.message 
    });
  }
};

exports.updateCart = async (req, res) => {
  try {
    // Vérification des données requises
    if (!req.body.eventDetails || !req.body.items) {
      return res.status(400).json({ message: "Les détails de l'événement et les articles sont requis" });
    }

    // Calcul du nouveau total
    const totalPrice = calculateTotal(req.body.items);

    // Mise à jour complète du panier
    const updatedCart = await Order.findOneAndUpdate(
      { 
        userId: req.user.id,
        status: 'pending'
      },
      {
        eventDetails: req.body.eventDetails,
        items: req.body.items,
        totalPrice,
        $inc: { __v: 1 } // Incrémente la version pour éviter les conflits
      },
      {
        new: true,
        runValidators: true
      }
    ).populate('items.dishId', 'name images category');

    if (!updatedCart) {
      return res.status(404).json({ message: "Panier non trouvé" });
    }

    // Transformation de la réponse
    const transformedItems = updatedCart.items.map(item => ({
      ...item.toObject(),
      image: item.dishId?.images?.[0] || null,
      dishName: item.dishId?.name || item.name,
      category: item.dishId?.category
    }));

    res.json({
      ...updatedCart.toObject(),
      items: transformedItems
    });
  } catch (error) {
    console.error("Erreur de mise à jour du panier:", error);
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        message: "Erreur de validation",
        errors: error.errors
      });
    }
    
    res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message 
    });
  }
};

exports.updateItemQuantity = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;

    if (!itemId || !quantity || quantity < 1) {
      return res.status(400).json({ message: "ID d'article et quantité valide requis" });
    }

    const cart = await Order.findOne({
      userId: req.user.id,
      status: 'pending',
      'items._id': itemId
    });

    if (!cart) {
      return res.status(404).json({ message: "Article ou panier non trouvé" });
    }

    // Mise à jour de la quantité
    const itemIndex = cart.items.findIndex(item => item._id.equals(itemId));
    cart.items[itemIndex].quantity = quantity;
    
    // Recalcul du total
    cart.totalPrice = calculateTotal(cart.items);
    
    await cart.save();

    res.json(cart);
  } catch (error) {
    console.error("Erreur de mise à jour de la quantité:", error);
    res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message 
    });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const { itemId } = req.params;

    const cart = await Order.findOneAndUpdate(
      { 
        userId: req.user.id,
        status: 'pending'
      },
      { 
        $pull: { items: { _id: itemId } } 
      },
      { 
        new: true 
      }
    );

    if (!cart) {
      return res.status(404).json({ message: "Panier non trouvé" });
    }

    // Recalcul du total si des items restent
    if (cart.items.length > 0) {
      cart.totalPrice = calculateTotal(cart.items);
      await cart.save();
    } else {
      // Si panier vide, on peut le supprimer
      await Order.deleteOne({ _id: cart._id });
      return res.json({ 
        message: "Dernier article supprimé, panier vide",
        cart: null 
      });
    }

    res.json(cart);
  } catch (error) {
    console.error("Erreur de suppression d'article:", error);
    res.status(500).json({ 
      message: 'Erreur serveur',
      error: error.message 
    });
  }
};

exports.createCart = async (req, res) => {
    try {
      const userId = req.user.id;
      const { eventDetails, items } = req.body;
  
      if (!eventDetails || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
          message: "Les détails de l'événement et une liste d'articles non vide sont requis"
        });
      }
  
      // Vérifie si un panier "pending" existe déjà pour cet utilisateur
      const existingCart = await Order.findOne({ userId, status: 'pending' });
      if (existingCart) {
        return res.status(400).json({
          message: "Un panier en cours existe déjà. Utilisez PUT pour le mettre à jour."
        });
      }
  
      const totalPrice = calculateTotal(items);
  
      const newOrder = new Order({
        userId,
        eventDetails,
        items,
        totalPrice,
        status: 'pending'
      });
  
      const savedOrder = await newOrder.save();
  
      // On peut également peupler les items si tu le veux dans la réponse
      await savedOrder.populate('items.dishId', 'name images category');
  
      const transformedItems = savedOrder.items.map(item => ({
        ...item.toObject(),
        image: item.dishId?.images?.[0] || null,
        dishName: item.dishId?.name || item.name,
        category: item.dishId?.category
      }));
  
      res.status(201).json({
        ...savedOrder.toObject(),
        items: transformedItems
      });
    } catch (error) {
      console.error("Erreur lors de la création du panier:", error);
      res.status(500).json({
        message: "Erreur serveur lors de la création du panier",
        error: error.message
      });
    }
  };
  