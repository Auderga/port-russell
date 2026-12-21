/**
 * @file Routes de l'API pour les réservations d'un catway (/catways/:id/reservations).
 * @module routes/reservations
 */

const express = require('express');
const reservationController = require('../controllers/reservationController');

// mergeParams permet de récupérer :id (numéro du catway) défini dans routes/catways.js
const router = express.Router({ mergeParams: true });

router.get('/', reservationController.listerDuCatway);
router.get('/:idReservation', reservationController.detail);
router.post('/', reservationController.creer);
router.put('/:idReservation', reservationController.modifier);
router.delete('/:idReservation', reservationController.supprimer);

module.exports = router;
