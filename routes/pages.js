/**
 * @file Routes des pages web du tableau de bord (préfixe /pages).
 * Protégées par le middleware `protegerPage` (voir app.js).
 * @module routes/pages
 */

const express = require('express');
const pageController = require('../controllers/pageController');

const router = express.Router();

router.get('/catways', pageController.pageCatways);
router.get('/catways/:id', pageController.pageCatwayDetails);
router.get('/catways/:id/reservations/:idReservation', pageController.pageReservationDetails);
router.get('/reservations', pageController.pageReservations);
router.get('/users', pageController.pageUsers);
router.get('/users/:email', pageController.pageUserDetails);

module.exports = router;
