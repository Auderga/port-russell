/**
 * @file Routes de l'API pour les catways (et leurs réservations).
 * Toutes ces routes sont protégées par le middleware `protegerApi` (voir app.js).
 * @module routes/catways
 */

const express = require('express');
const catwayController = require('../controllers/catwayController');
const reservationsRoutes = require('./reservations');

const router = express.Router();

router.get('/', catwayController.lister);
router.get('/:id', catwayController.detail);
router.post('/', catwayController.creer);
router.put('/:id', catwayController.modifier);
router.delete('/:id', catwayController.supprimer);

// Les réservations sont une sous-ressource des catways : /catways/:id/reservations
router.use('/:id/reservations', reservationsRoutes);

module.exports = router;
