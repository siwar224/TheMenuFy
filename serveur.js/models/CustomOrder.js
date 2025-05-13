
// models/CustomOrder.js
const mongoose = require("mongoose");

const CustomOrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    eventType: {
      type: String,
      required: true
    },
    eventDate: {
      type: Date,
      required: true
    },
    guestCount: {
      type: Number,
      required: true
    },
    dishes: [
      {
        dish: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Dish',
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          default: 1
        },
        customizations: {
          type: Map,
          of: String
        },
        specialInstructions: String
      }
    ],
    theme: String,
    totalPrice: {
      type: Number,
      required: true
    },
    specialRequirements: String,
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'delivered', 'cancelled'],
      default: 'pending'
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending'
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("CustomOrder", CustomOrderSchema);