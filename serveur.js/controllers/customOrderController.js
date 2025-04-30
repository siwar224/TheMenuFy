const CustomOrder = require("../models/CustomOrder");
const Dish = require("../models/Dish");

exports.createCustomOrder = async (req, res) => {
  try {
    const { dishes, eventType, eventDate, guestCount, theme, specialRequirements } = req.body;
    
    // Calculer le prix total
    let totalPrice = 0;
    const orderDishes = [];

    for (const item of dishes) {
      const dish = await Dish.findById(item.dishId);
      if (!dish) {
        return res.status(404).json({ message: `Plat avec ID ${item.dishId} non trouvé` });
      }

      // Prix de base du plat
      let dishPrice = dish.basePrice * item.quantity;

      // Ajouter les prix des personnalisations
      if (item.customizations) {
        for (const [optionName, selectedOption] of Object.entries(item.customizations)) {
          const customOption = dish.customizationOptions
            .find(opt => opt.name === optionName)
            ?.options.find(o => o.name === selectedOption);
          
          if (customOption && customOption.price) {
            dishPrice += customOption.price * item.quantity;
          }
        }
      }

      totalPrice += dishPrice;
      
      orderDishes.push({
        dish: item.dishId,
        quantity: item.quantity,
        customizations: item.customizations,
        specialInstructions: item.specialInstructions
      });
    }

    const newOrder = new CustomOrder({
      user: req.user._id, // Supposons que vous avez un middleware d'authentification
      eventType,
      eventDate,
      guestCount,
      dishes: orderDishes,
      theme,
      specialRequirements,
      totalPrice
    });

    const savedOrder = await newOrder.save();
    res.status(201).json(savedOrder);
  } catch (error) {
    console.error("Error creating custom order:", error);
    res.status(400).json({ message: "Erreur lors de la création de la commande", error: error.message });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await CustomOrder.find({ user: req.user._id })
      .populate('dishes.dish')
      .sort({ createdAt: -1 });
    
    res.status(200).json(orders);
  } catch (error) {
    console.error("Error fetching user orders:", error);
    res.status(500).json({ message: "Erreur lors de la récupération des commandes" });
  }
};