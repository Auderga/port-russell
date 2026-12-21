/**
 * @file Script de création (ou de mise à jour) du compte administrateur.
 *
 * Les identifiants ne sont jamais écrits dans le code : ils sont lus dans les
 * variables d'environnement ADMIN_USERNAME, ADMIN_EMAIL et ADMIN_PASSWORD (fichier .env).
 *
 * Utilisation : `npm run create-admin`
 * @module scripts/create-admin
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connecterBaseDeDonnees = require('../config/db');
const User = require('../models/User');
const userService = require('../services/userService');

/**
 * Crée le compte administrateur, ou met à jour son mot de passe s'il existe déjà.
 *
 * @async
 * @returns {Promise<void>}
 */
async function creerAdmin() {
  const username = process.env.ADMIN_USERNAME || 'admin';
  const email = process.env.ADMIN_EMAIL;
  const motDePasse = process.env.ADMIN_PASSWORD;

  if (!email || !motDePasse) {
    throw new Error('Renseignez ADMIN_EMAIL et ADMIN_PASSWORD dans le fichier .env');
  }
  userService.verifierMotDePasse(motDePasse);

  await connecterBaseDeDonnees(process.env.MONGO_URI);

  const existant = await User.findOne({ email: email.toLowerCase() });
  if (existant) {
    existant.username = username;
    existant.password = await userService.chiffrerMotDePasse(motDePasse);
    await existant.save();
    console.log('Compte administrateur mis à jour : ' + email);
  } else {
    await userService.creerUtilisateur({ username: username, email: email, password: motDePasse });
    console.log('Compte administrateur créé : ' + email);
  }
}

creerAdmin()
  .catch(function (erreur) {
    console.error('Erreur : ' + erreur.message);
    process.exitCode = 1;
  })
  .finally(function () {
    return mongoose.disconnect();
  });
