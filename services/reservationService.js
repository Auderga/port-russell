/**
 * @file Logique métier des réservations.
 * @module services/reservationService
 */

const mongoose = require('mongoose');
const Reservation = require('../models/Reservation');
const HttpError = require('../utils/HttpError');
const catwayService = require('./catwayService');

/**
 * Transforme deux valeurs en dates valides et vérifie leur ordre.
 *
 * @param {string|Date} debut - Date de début.
 * @param {string|Date} fin - Date de fin.
 * @returns {{startDate: Date, endDate: Date}}
 * @throws {HttpError} 400 si une date est invalide ou si la fin n'est pas après le début.
 */
function lireDates(debut, fin) {
  const startDate = new Date(debut);
  const endDate = new Date(fin);
  if (!debut || !fin || isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
    throw new HttpError(400, 'Les dates de début et de fin sont obligatoires et doivent être valides');
  }
  if (endDate <= startDate) {
    throw new HttpError(400, 'La date de fin doit être postérieure à la date de début');
  }
  return { startDate, endDate };
}

/**
 * Vérifie qu'aucune autre réservation n'occupe le catway sur la période.
 *
 * @async
 * @param {number} catwayNumber - Numéro du catway.
 * @param {Date} startDate - Début de la période.
 * @param {Date} endDate - Fin de la période.
 * @param {string} [idExclu] - Réservation à ignorer (celle qu'on modifie).
 * @returns {Promise<void>}
 * @throws {HttpError} 409 si le catway est déjà réservé sur cette période.
 */
async function verifierDisponibilite(catwayNumber, startDate, endDate, idExclu) {
  const filtre = {
    catwayNumber: catwayNumber,
    startDate: { $lt: endDate },
    endDate: { $gt: startDate }
  };
  if (idExclu) {
    filtre._id = { $ne: idExclu };
  }
  const conflit = await Reservation.findOne(filtre);
  if (conflit) {
    throw new HttpError(409, 'Ce catway est déjà réservé sur tout ou partie de cette période');
  }
}

/**
 * Liste toutes les réservations, ou seulement celles en cours aujourd'hui.
 *
 * @async
 * @param {Object} [options]
 * @param {boolean} [options.enCours=false] - Si vrai, ne garde que les réservations en cours.
 * @returns {Promise<Array<module:models/Reservation~Reservation>>}
 */
async function listerReservations(options = {}) {
  const filtre = {};
  if (options.enCours) {
    const maintenant = new Date();
    filtre.startDate = { $lte: maintenant };
    filtre.endDate = { $gte: maintenant };
  }
  return Reservation.find(filtre).sort({ startDate: 1 });
}

/**
 * Liste les réservations d'un catway.
 *
 * @async
 * @param {string|number} catwayId - Numéro du catway.
 * @returns {Promise<Array<module:models/Reservation~Reservation>>}
 * @throws {HttpError} 404 si le catway n'existe pas.
 */
async function listerReservationsDuCatway(catwayId) {
  const catway = await catwayService.trouverCatway(catwayId);
  return Reservation.find({ catwayNumber: catway.catwayNumber }).sort({ startDate: 1 });
}

/**
 * Récupère une réservation d'un catway.
 *
 * @async
 * @param {string|number} catwayId - Numéro du catway.
 * @param {string} idReservation - Identifiant MongoDB de la réservation.
 * @returns {Promise<module:models/Reservation~Reservation>}
 * @throws {HttpError} 400 si l'identifiant est invalide, 404 si la réservation n'existe pas.
 */
async function trouverReservation(catwayId, idReservation) {
  const catwayNumber = catwayService.lireNumeroCatway(catwayId);
  if (!mongoose.isValidObjectId(idReservation)) {
    throw new HttpError(400, 'Identifiant de réservation invalide');
  }
  const reservation = await Reservation.findOne({ _id: idReservation, catwayNumber: catwayNumber });
  if (!reservation) {
    throw new HttpError(404, 'Réservation introuvable');
  }
  return reservation;
}

/**
 * Crée une réservation sur un catway existant et libre.
 *
 * @async
 * @param {string|number} catwayId - Numéro du catway.
 * @param {Object} donnees - Données envoyées par le client.
 * @param {string} donnees.clientName - Nom du client.
 * @param {string} donnees.boatName - Nom du bateau.
 * @param {string} donnees.startDate - Date de début.
 * @param {string} donnees.endDate - Date de fin.
 * @returns {Promise<module:models/Reservation~Reservation>} La réservation créée.
 */
async function creerReservation(catwayId, donnees) {
  const catway = await catwayService.trouverCatway(catwayId);
  const { startDate, endDate } = lireDates(donnees.startDate, donnees.endDate);
  await verifierDisponibilite(catway.catwayNumber, startDate, endDate);

  return Reservation.create({
    catwayNumber: catway.catwayNumber,
    clientName: donnees.clientName,
    boatName: donnees.boatName,
    startDate: startDate,
    endDate: endDate
  });
}

/**
 * Modifie une réservation (client, bateau et/ou dates).
 *
 * @async
 * @param {string|number} catwayId - Numéro du catway.
 * @param {string} idReservation - Identifiant de la réservation.
 * @param {Object} donnees - Champs à modifier (tous facultatifs).
 * @returns {Promise<module:models/Reservation~Reservation>} La réservation modifiée.
 */
async function modifierReservation(catwayId, idReservation, donnees) {
  const reservation = await trouverReservation(catwayId, idReservation);

  if (donnees.clientName !== undefined) reservation.clientName = donnees.clientName;
  if (donnees.boatName !== undefined) reservation.boatName = donnees.boatName;

  const { startDate, endDate } = lireDates(
    donnees.startDate !== undefined ? donnees.startDate : reservation.startDate,
    donnees.endDate !== undefined ? donnees.endDate : reservation.endDate
  );
  await verifierDisponibilite(reservation.catwayNumber, startDate, endDate, reservation._id);

  reservation.startDate = startDate;
  reservation.endDate = endDate;
  await reservation.save();
  return reservation;
}

/**
 * Supprime une réservation.
 *
 * @async
 * @param {string|number} catwayId - Numéro du catway.
 * @param {string} idReservation - Identifiant de la réservation.
 * @returns {Promise<void>}
 */
async function supprimerReservation(catwayId, idReservation) {
  const reservation = await trouverReservation(catwayId, idReservation);
  await reservation.deleteOne();
}

module.exports = {
  listerReservations,
  listerReservationsDuCatway,
  trouverReservation,
  creerReservation,
  modifierReservation,
  supprimerReservation
};
