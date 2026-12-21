const mongoose = require('mongoose');

// Description d'une réservation
const reservationSchema = new mongoose.Schema({
  // Numéro du catway réservé
  catwayNumber: {
    type: Number,
    required: true
  },
  // Nom du client
  clientName: {
    type: String,
    required: true
  },
  // Nom du bateau
  boatName: {
    type: String,
    required: true
  },
  // Date de début
  startDate: {
    type: Date,
    required: true
  },
  // Date de fin
  endDate: {
    type: Date,
    required: true
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);