/**
 * @file Modèle Mongoose d'une réservation de catway.
 * @module models/Reservation
 */

const mongoose = require('mongoose');

/**
 * @typedef {Object} Reservation
 * @property {number} catwayNumber - Numéro du catway réservé.
 * @property {string} clientName - Nom du client.
 * @property {string} boatName - Nom du bateau amarré.
 * @property {Date} startDate - Date de début de la réservation.
 * @property {Date} endDate - Date de fin (strictement après la date de début).
 */

const reservationSchema = new mongoose.Schema({
  catwayNumber: {
    type: Number,
    required: [true, 'Le numéro du catway est obligatoire'],
    min: [1, 'Le numéro du catway doit être supérieur ou égal à 1']
  },
  clientName: {
    type: String,
    required: [true, 'Le nom du client est obligatoire'],
    trim: true,
    minlength: [2, 'Le nom du client doit contenir au moins 2 caractères'],
    maxlength: [100, 'Le nom du client ne doit pas dépasser 100 caractères']
  },
  boatName: {
    type: String,
    required: [true, 'Le nom du bateau est obligatoire'],
    trim: true,
    minlength: [2, 'Le nom du bateau doit contenir au moins 2 caractères'],
    maxlength: [100, 'Le nom du bateau ne doit pas dépasser 100 caractères']
  },
  startDate: {
    type: Date,
    required: [true, 'La date de début est obligatoire']
  },
  endDate: {
    type: Date,
    required: [true, 'La date de fin est obligatoire']
  }
});

// Règle de cohérence : la date de fin doit être après la date de début
reservationSchema.pre('validate', function () {
  if (this.startDate && this.endDate && this.endDate <= this.startDate) {
    this.invalidate('endDate', 'La date de fin doit être postérieure à la date de début');
  }
});

module.exports = mongoose.model('Reservation', reservationSchema);
