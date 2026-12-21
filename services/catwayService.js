/**
 * @file Logique métier des catways.
 * @module services/catwayService
 */

const Catway = require('../models/Catway');
const Reservation = require('../models/Reservation');
const HttpError = require('../utils/HttpError');

/**
 * Transforme le paramètre d'URL en numéro de catway valide.
 *
 * @param {string|number} id - Numéro reçu dans l'URL.
 * @returns {number} Numéro de catway (entier positif).
 * @throws {HttpError} 400 si le numéro n'est pas un entier positif.
 */
function lireNumeroCatway(id) {
  const numero = Number(id);
  if (!Number.isInteger(numero) || numero < 1) {
    throw new HttpError(400, 'Le numéro de catway doit être un entier positif');
  }
  return numero;
}

/**
 * Liste tous les catways, triés par numéro.
 *
 * @async
 * @returns {Promise<Array<module:models/Catway~Catway>>}
 */
async function listerCatways() {
  return Catway.find().sort({ catwayNumber: 1 });
}

/**
 * Récupère un catway grâce à son numéro.
 *
 * @async
 * @param {string|number} id - Numéro du catway.
 * @returns {Promise<module:models/Catway~Catway>}
 * @throws {HttpError} 404 si le catway n'existe pas.
 */
async function trouverCatway(id) {
  const catway = await Catway.findOne({ catwayNumber: lireNumeroCatway(id) });
  if (!catway) {
    throw new HttpError(404, 'Catway introuvable');
  }
  return catway;
}

/**
 * Crée un nouveau catway.
 *
 * @async
 * @param {Object} donnees - Données envoyées par le client.
 * @param {number} donnees.catwayNumber - Numéro unique.
 * @param {string} donnees.catwayType - "long" ou "short".
 * @param {string} donnees.catwayState - Description de l'état.
 * @returns {Promise<module:models/Catway~Catway>} Le catway créé.
 */
async function creerCatway(donnees) {
  return Catway.create({
    catwayNumber: donnees.catwayNumber,
    catwayType: donnees.catwayType,
    catwayState: donnees.catwayState
  });
}

/**
 * Modifie l'état d'un catway. Le numéro et le type ne sont pas modifiables.
 *
 * @async
 * @param {string|number} id - Numéro du catway.
 * @param {Object} donnees - Données envoyées par le client.
 * @param {string} donnees.catwayState - Nouvelle description de l'état.
 * @returns {Promise<module:models/Catway~Catway>} Le catway modifié.
 * @throws {HttpError} 400 si on tente de changer le numéro ou le type, ou si l'état est vide.
 */
async function modifierEtatCatway(id, donnees) {
  const catway = await trouverCatway(id);

  if (donnees.catwayNumber !== undefined && Number(donnees.catwayNumber) !== catway.catwayNumber) {
    throw new HttpError(400, "Le numéro d'un catway n'est pas modifiable");
  }
  if (donnees.catwayType !== undefined && donnees.catwayType !== catway.catwayType) {
    throw new HttpError(400, "Le type d'un catway n'est pas modifiable");
  }
  if (typeof donnees.catwayState !== 'string' || donnees.catwayState.trim() === '') {
    throw new HttpError(400, "L'état du catway est obligatoire");
  }

  catway.catwayState = donnees.catwayState;
  await catway.save();
  return catway;
}

/**
 * Supprime un catway, sauf s'il a des réservations en cours ou à venir.
 *
 * @async
 * @param {string|number} id - Numéro du catway.
 * @returns {Promise<void>}
 * @throws {HttpError} 409 si des réservations en cours ou à venir existent.
 */
async function supprimerCatway(id) {
  const catway = await trouverCatway(id);
  const reservationsActives = await Reservation.countDocuments({
    catwayNumber: catway.catwayNumber,
    endDate: { $gte: new Date() }
  });
  if (reservationsActives > 0) {
    throw new HttpError(409, 'Impossible de supprimer ce catway : il a des réservations en cours ou à venir');
  }
  await catway.deleteOne();
}

module.exports = {
  lireNumeroCatway,
  listerCatways,
  trouverCatway,
  creerCatway,
  modifierEtatCatway,
  supprimerCatway
};
