/**
 * @file Modèle Mongoose d'un catway (petit appontement pour amarrer un bateau).
 * @module models/Catway
 */

const mongoose = require('mongoose');

/**
 * @typedef {Object} Catway
 * @property {number} catwayNumber - Numéro unique du catway (entier positif).
 * @property {('long'|'short')} catwayType - Type du catway : "long" ou "short".
 * @property {string} catwayState - Description de l'état de la passerelle.
 */

const catwaySchema = new mongoose.Schema({
  catwayNumber: {
    type: Number,
    required: [true, 'Le numéro du catway est obligatoire'],
    unique: true,
    min: [1, 'Le numéro du catway doit être supérieur ou égal à 1'],
    validate: {
      validator: Number.isInteger,
      message: 'Le numéro du catway doit être un nombre entier'
    }
  },
  catwayType: {
    type: String,
    required: [true, 'Le type du catway est obligatoire'],
    enum: {
      values: ['long', 'short'],
      message: 'Le type du catway doit être "long" ou "short"'
    }
  },
  catwayState: {
    type: String,
    required: [true, "L'état du catway est obligatoire"],
    trim: true,
    minlength: [2, "L'état du catway doit contenir au moins 2 caractères"],
    maxlength: [500, "L'état du catway ne doit pas dépasser 500 caractères"]
  }
});

module.exports = mongoose.model('Catway', catwaySchema);
