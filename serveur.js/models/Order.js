const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  dishId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dish', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true },
  customizations: { type: Object, default: {} },
  specialInstructions: { type: String, default: '' }
});

const eventDetailsSchema = new mongoose.Schema({
  eventType: { type: String, required: true },
  date: { type: Date, required: true },
  guestCount: { type: Number, required: true, min: 1 },
  theme: { type: String, default: '' },
  specialRequirements: { type: String, default: '' }
});

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  eventDetails: { type: eventDetailsSchema, required: true },
  items: [orderItemSchema],
  totalPrice: { type: Number, required: true },
  status: { type: String, default: 'pending', enum: ['pending', 'confirmed', 'cancelled'] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', orderSchema);
 