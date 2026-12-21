const mongoose = require('mongoose');

// Descript catway
const catwaySchema = new mongoose.Schema({
  // Numéro du catway : obligatoire et unique
  catwayNumber: {
    type: Number,
    required: true,
    unique: true
  },
  // Type : seulement "long" ou "short"
  catwayType: {
    type: String,
    required: true,
    enum: ['long', 'short']
  },
  // DescripT l'état de la passerelle
  catwayState: {
    type: String,
    required: true
  }
});

module.exports = mongoose.model('Catway', catwaySchema);