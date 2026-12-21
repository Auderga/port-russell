const mongoose = require('mongoose');

// Description d'un utilisateur de la capitainerie
const userSchema = new mongoose.Schema({
  // Nom d'utilisateur
  username: {
    type: String,
    required: true
  },
  // Email : obligatoire, unique et au bon format
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Adresse email invalide']
  },
  // Mot de passe : au moins 8 caractères
  password: {
    type: String,
    required: true,
    minlength: 8
  }
});

module.exports = mongoose.model('User', userSchema);