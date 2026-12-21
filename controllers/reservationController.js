/**
 * @file Controller des réservations.
 * @module controllers/reservationController
 */

const reservationService = require('../services/reservationService');

/**
 * GET /reservations : liste toutes les réservations.
 * Avec `?enCours=true`, ne renvoie que les réservations en cours aujourd'hui.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec la liste.
 */
async function listerToutes(req, res, next) {
  try {
    const reservations = await reservationService.listerReservations({
      enCours: req.query.enCours === 'true'
    });
    res.status(200).json(reservations);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * GET /catways/:id/reservations : liste les réservations d'un catway.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec la liste.
 */
async function listerDuCatway(req, res, next) {
  try {
    const reservations = await reservationService.listerReservationsDuCatway(req.params.id);
    res.status(200).json(reservations);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * GET /catways/:id/reservations/:idReservation : détails d'une réservation.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200, ou 404 si la réservation n'existe pas.
 */
async function detail(req, res, next) {
  try {
    const reservation = await reservationService.trouverReservation(req.params.id, req.params.idReservation);
    res.status(200).json(reservation);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * POST /catways/:id/reservations : crée une réservation.
 *
 * @async
 * @param {express.Request} req - Corps : clientName, boatName, startDate, endDate.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 201 avec la réservation créée.
 */
async function creer(req, res, next) {
  try {
    const reservation = await reservationService.creerReservation(req.params.id, req.body);
    res.status(201).json(reservation);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * PUT /catways/:id/reservations/:idReservation : modifie une réservation.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec la réservation modifiée.
 */
async function modifier(req, res, next) {
  try {
    const reservation = await reservationService.modifierReservation(
      req.params.id,
      req.params.idReservation,
      req.body
    );
    res.status(200).json(reservation);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * DELETE /catways/:id/reservations/:idReservation : supprime une réservation.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec un message de confirmation.
 */
async function supprimer(req, res, next) {
  try {
    await reservationService.supprimerReservation(req.params.id, req.params.idReservation);
    res.status(200).json({ message: 'Réservation supprimée' });
  } catch (erreur) {
    next(erreur);
  }
}

module.exports = { listerToutes, listerDuCatway, detail, creer, modifier, supprimer };
