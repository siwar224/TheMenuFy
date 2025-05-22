const mongoose = require("mongoose");
const EventSchema = new mongoose.Schema({
    type: { type: String, required: true },
    date: { type: Date, required: true },
    guests: { type: Number, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    goal: { type: String },
    location: { type: String },
    duration: { type: Number, default: 180 },
    guestType: { type: String, enum: ['Adultes', 'Enfants', 'Mixte'] },
    dietaryPreferences: { type: [String], default: [] },
    theme: { type: String, required: true }, 
    budget: { type: Number, default: 0 }, 
    guestsDetails: [
      {
        name: { type: String },
        age: { type: Number },
        dietaryRestrictions: { type: [String] }
      }
    ],
    servicesRequested: [
      { type: String, enum: ['Décoration', 'Serveurs', 'Livraison', 'Animation'] }
    ],
    paymentStatus: { 
      type: String, 
      enum: ['En attente', 'Payé', 'Annulé'], 
      default: 'En attente' 
    },
    dishes: [{
      dish: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'EventDish'
      },
      customizations: {
        excludedIngredients: [String],
        specialRequests: String,
        quantity: {
          type: Number,
          default: 1,
          min: 1
        }
      }
    }],
    price: {
      type: Number,
      default: 0,
      min: [0, "Le prix de l'événement ne peut pas être négatif !"],
      set: v => Math.round(v * 100) / 100
    },
    specialRequests: { type: String, default: '' },
    rating: { type: Number, min: 1, max: 5 },
    reviews: [{
      userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      text: { type: String },
      createdAt: { type: Date, default: Date.now }
    }],
    status: { type: String, enum: ['draft', 'completed'], default: 'draft' },
    createdAt: { type: Date, default: Date.now }
  });
  
  module.exports = mongoose.model('Event', EventSchema);
  