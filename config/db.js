/**
 * @file Connexion à la base de données MongoDB.
 * @module config/db
 */

const mongoose = require('mongoose');

/**
 * Connecte l'application à MongoDB grâce à Mongoose.
 *
 * @async
 * @param {string} uri - Adresse de connexion MongoDB (variable d'environnement MONGO_URI).
 * @returns {Promise<void>}
 * @throws {Error} Si l'adresse est absente ou si la connexion échoue.
 */
async function connecterBaseDeDonnees(uri) {
  if (!uri) {
    throw new Error("La variable d'environnement MONGO_URI est manquante");
  }
  await mongoose.connect(uri);
  console.log('Connexion à MongoDB réussie');
}

module.exports = connecterBaseDeDonnees;
