const express = require('express');
const router = express.Router();
const Reservation = require('../models/Reservation');
const Catway = require('../models/Catway');

// GET /catways/:id/reservations : toutes les réservations d'un catway
router.get('/:id/reservations', async function (req, res) {
  try {
    const reservations = await Reservation.find({ catwayNumber: req.params.id });
    res.json(reservations);
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

// GET /catways/:id/reservations/:idReservation : une seule réservation
router.get('/:id/reservations/:idReservation', async function (req, res) {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.idReservation,
      catwayNumber: req.params.id
    });
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation introuvable' });
    }
    res.json(reservation);
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

// POST /catways/:id/reservations : créer une réservation
router.post('/:id/reservations', async function (req, res) {
  try {
    // On vérifie que le catway existe
    const catway = await Catway.findOne({ catwayNumber: req.params.id });
    if (!catway) {
      return res.status(404).json({ message: 'Catway introuvable' });
    }

    // On vérifie que la date de fin est après la date de début
    if (new Date(req.body.endDate) <= new Date(req.body.startDate)) {
      return res.status(400).json({ message: 'La date de fin doit être après la date de début' });
    }

    const nouvelleReservation = new Reservation({
      catwayNumber: req.params.id,
      clientName: req.body.clientName,
      boatName: req.body.boatName,
      startDate: req.body.startDate,
      endDate: req.body.endDate
    });
    await nouvelleReservation.save();
    res.status(201).json(nouvelleReservation);
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

// PUT /catways/:id/reservations/:idReservation : modifier une réservation
router.put('/:id/reservations/:idReservation', async function (req, res) {
  try {
    const reservation = await Reservation.findOne({
      _id: req.params.idReservation,
      catwayNumber: req.params.id
    });
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation introuvable' });
    }

    // On remplace seulement les informations envoyées
    if (req.body.clientName) reservation.clientName = req.body.clientName;
    if (req.body.boatName) reservation.boatName = req.body.boatName;
    if (req.body.startDate) reservation.startDate = req.body.startDate;
    if (req.body.endDate) reservation.endDate = req.body.endDate;

    // On vérifie de nouveau les dates
    if (reservation.endDate <= reservation.startDate) {
      return res.status(400).json({ message: 'La date de fin doit être après la date de début' });
    }

    await reservation.save();
    res.json(reservation);
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

// DELETE /catways/:id/reservations/:idReservation : supprimer une réservation
router.delete('/:id/reservations/:idReservation', async function (req, res) {
  try {
    const reservation = await Reservation.findOneAndDelete({
      _id: req.params.idReservation,
      catwayNumber: req.params.id
    });
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation introuvable' });
    }
    res.json({ message: 'Réservation supprimée' });
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

module.exports = router;