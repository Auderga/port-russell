/**
 * @file Logique métier de l'authentification (connexion et jetons JWT).
 * @module services/authService
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

/** Durée de validité du jeton de connexion. */
const DUREE_JETON = '24h';

/**
 * Vérifie l'email et le mot de passe d'un utilisateur.
 *
 * @async
 * @param {string} email - Email saisi.
 * @param {string} motDePasse - Mot de passe saisi.
 * @returns {Promise<module:models/User~User>} L'utilisateur authentifié.
 * @throws {HttpError} 400 si un champ manque, 401 si les identifiants sont incorrects.
 */
async function authentifier(email, motDePasse) {
  if (!email || !motDePasse) {
    throw new HttpError(400, "L'email et le mot de passe sont obligatoires");
  }
  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(motDePasse, user.password))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }
  return user;
}

/**
 * Crée un jeton JWT pour un utilisateur connecté.
 *
 * @param {module:models/User~User} user - Utilisateur authentifié.
 * @returns {string} Jeton JWT signé.
 */
function genererJeton(user) {
  return jwt.sign(
    { id: user._id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: DUREE_JETON }
  );
}

/**
 * Vérifie un jeton JWT et renvoie les informations qu'il contient.
 *
 * @param {string} jeton - Jeton JWT.
 * @returns {{id: string, username: string, email: string}} Informations de l'utilisateur.
 * @throws {Error} Si le jeton est invalide ou expiré.
 */
function verifierJeton(jeton) {
  return jwt.verify(jeton, process.env.JWT_SECRET);
}

module.exports = {
  authentifier,
  genererJeton,
  verifierJeton
};
