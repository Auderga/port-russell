/**
 * @file Modèle Mongoose d'un utilisateur de la capitainerie.
 * @module models/User
 */

const mongoose = require('mongoose');

/**
 * @typedef {Object} User
 * @property {string} username - Nom d'utilisateur.
 * @property {string} email - Adresse email unique (sert d'identifiant).
 * @property {string} password - Mot de passe chiffré avec bcrypt (jamais renvoyé par l'API).
 */

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: [true, "Le nom d'utilisateur est obligatoire"],
    trim: true,
    minlength: [2, "Le nom d'utilisateur doit contenir au moins 2 caractères"],
    maxlength: [50, "Le nom d'utilisateur ne doit pas dépasser 50 caractères"]
  },
  email: {
    type: String,
    required: [true, "L'email est obligatoire"],
    unique: true,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Adresse email invalide']
  },
  password: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire']
  }
});

// Le mot de passe n'est jamais renvoyé dans les réponses JSON
userSchema.set('toJSON', {
  transform: function (document, resultat) {
    delete resultat.password;
    delete resultat.__v;
    return resultat;
  }
});

module.exports = mongoose.model('User', userSchema);
