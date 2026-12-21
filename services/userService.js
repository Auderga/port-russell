/**
 * @file Logique métier des utilisateurs de la capitainerie.
 * @module services/userService
 */

const bcrypt = require('bcryptjs');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

/** Longueur minimale d'un mot de passe. */
const LONGUEUR_MIN_MOT_DE_PASSE = 8;

/**
 * Vérifie qu'un mot de passe respecte les règles de sécurité.
 *
 * @param {string} motDePasse - Mot de passe en clair.
 * @returns {void}
 * @throws {HttpError} 400 si le mot de passe est trop court ou sans lettre ni chiffre.
 */
function verifierMotDePasse(motDePasse) {
  if (typeof motDePasse !== 'string' || motDePasse.length < LONGUEUR_MIN_MOT_DE_PASSE) {
    throw new HttpError(400, 'Le mot de passe doit contenir au moins 8 caractères');
  }
  if (!/[a-zA-Z]/.test(motDePasse) || !/[0-9]/.test(motDePasse)) {
    throw new HttpError(400, 'Le mot de passe doit contenir au moins une lettre et un chiffre');
  }
}

/**
 * Chiffre un mot de passe avec bcrypt.
 *
 * @async
 * @param {string} motDePasse - Mot de passe en clair.
 * @returns {Promise<string>} Mot de passe chiffré.
 */
async function chiffrerMotDePasse(motDePasse) {
  return bcrypt.hash(motDePasse, 10);
}

/**
 * Liste tous les utilisateurs (sans les mots de passe).
 *
 * @async
 * @returns {Promise<Array<module:models/User~User>>}
 */
async function listerUtilisateurs() {
  return User.find().sort({ username: 1 });
}

/**
 * Récupère un utilisateur grâce à son email.
 *
 * @async
 * @param {string} email - Email de l'utilisateur.
 * @returns {Promise<module:models/User~User>}
 * @throws {HttpError} 404 si l'utilisateur n'existe pas.
 */
async function trouverUtilisateur(email) {
  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  if (!user) {
    throw new HttpError(404, 'Utilisateur introuvable');
  }
  return user;
}

/**
 * Crée un utilisateur avec un mot de passe chiffré.
 *
 * @async
 * @param {Object} donnees - Données envoyées par le client.
 * @param {string} donnees.username - Nom d'utilisateur.
 * @param {string} donnees.email - Email unique.
 * @param {string} donnees.password - Mot de passe en clair.
 * @returns {Promise<module:models/User~User>} L'utilisateur créé.
 */
async function creerUtilisateur(donnees) {
  verifierMotDePasse(donnees.password);
  return User.create({
    username: donnees.username,
    email: donnees.email,
    password: await chiffrerMotDePasse(donnees.password)
  });
}

/**
 * Modifie un utilisateur. Le mot de passe n'est changé que s'il est fourni.
 *
 * @async
 * @param {string} email - Email actuel de l'utilisateur.
 * @param {Object} donnees - Champs à modifier (tous facultatifs).
 * @returns {Promise<module:models/User~User>} L'utilisateur modifié.
 */
async function modifierUtilisateur(email, donnees) {
  const user = await trouverUtilisateur(email);

  if (donnees.username !== undefined) user.username = donnees.username;
  if (donnees.email !== undefined && donnees.email !== '') user.email = donnees.email;
  if (donnees.password) {
    verifierMotDePasse(donnees.password);
    user.password = await chiffrerMotDePasse(donnees.password);
  }

  await user.save();
  return user;
}

/**
 * Supprime un utilisateur. On ne peut pas supprimer son propre compte.
 *
 * @async
 * @param {string} email - Email de l'utilisateur à supprimer.
 * @param {string} emailConnecte - Email de l'utilisateur qui fait la demande.
 * @returns {Promise<void>}
 * @throws {HttpError} 403 si l'utilisateur tente de supprimer son propre compte.
 */
async function supprimerUtilisateur(email, emailConnecte) {
  const user = await trouverUtilisateur(email);
  if (user.email === String(emailConnecte).toLowerCase()) {
    throw new HttpError(403, 'Vous ne pouvez pas supprimer votre propre compte');
  }
  await user.deleteOne();
}

module.exports = {
  verifierMotDePasse,
  chiffrerMotDePasse,
  listerUtilisateurs,
  trouverUtilisateur,
  creerUtilisateur,
  modifierUtilisateur,
  supprimerUtilisateur
};
