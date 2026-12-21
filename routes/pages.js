const User = require('../models/User');
const bcrypt = require('bcryptjs');

const express = require('express');
const router = express.Router();
const Catway = require('../models/Catway');
const Reservation = require('../models/Reservation');
// ===== CATWAYS =====

// Page : liste de tous les catways
router.get('/catways', async function (req, res) {
  const catways = await Catway.find().sort({ catwayNumber: 1 });
  res.render('catways', { catways: catways, erreur: null });
});

// Page : détails d'un catway
router.get('/catways/:id', async function (req, res) {
  const catway = await Catway.findOne({ catwayNumber: req.params.id });
  if (!catway) {
    return res.redirect('/pages/catways');
  }
  res.render('catway-details', { catway: catway });
});

// Formulaire : créer un catway
router.post('/catways', async function (req, res) {
  try {
    await Catway.create({
      catwayNumber: req.body.catwayNumber,
      catwayType: req.body.catwayType,
      catwayState: req.body.catwayState
    });
    res.redirect('/pages/catways');
  } catch (erreur) {
    // En cas d'erreur, on réaffiche la page avec un message
    let message = erreur.message;
    if (erreur.code === 11000) {
      message = 'Ce numéro de catway existe déjà';
    }
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    res.render('catways', { catways: catways, erreur: message });
  }
});

// Formulaire : modifier l'état d'un catway
router.post('/catways/:id/modifier', async function (req, res) {
  await Catway.findOneAndUpdate(
    { catwayNumber: req.params.id },
    { catwayState: req.body.catwayState }
  );
  res.redirect('/pages/catways');
});

// Formulaire : supprimer un catway
router.post('/catways/:id/supprimer', async function (req, res) {
  await Catway.findOneAndDelete({ catwayNumber: req.params.id });
  res.redirect('/pages/catways');
});

// ===== RÉSERVATIONS =====

// Page : liste de toutes les réservations
router.get('/reservations', async function (req, res) {
  const reservations = await Reservation.find().sort({ startDate: 1 });
  const catways = await Catway.find().sort({ catwayNumber: 1 });
  res.render('reservations', { reservations: reservations, catways: catways, erreur: null });
});

// Page : détails d'une réservation (avec le formulaire de modification)
router.get('/reservations/:id', async function (req, res) {
  try {
    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.redirect('/pages/reservations');
    }
    res.render('reservation-details', { reservation: reservation, erreur: null });
  } catch (erreur) {
    res.redirect('/pages/reservations');
  }
});

// Formulaire : créer une réservation
router.post('/reservations', async function (req, res) {
  let message = null;

  // Vérification des dates
  if (new Date(req.body.endDate) <= new Date(req.body.startDate)) {
    message = 'La date de fin doit être après la date de début';
  } else {
    try {
      await Reservation.create({
        catwayNumber: req.body.catwayNumber,
        clientName: req.body.clientName,
        boatName: req.body.boatName,
        startDate: req.body.startDate,
        endDate: req.body.endDate
      });
      return res.redirect('/pages/reservations');
    } catch (erreur) {
      message = erreur.message;
    }
  }

  // S'il y a une erreur, on réaffiche la page avec le message
  const reservations = await Reservation.find().sort({ startDate: 1 });
  const catways = await Catway.find().sort({ catwayNumber: 1 });
  res.render('reservations', { reservations: reservations, catways: catways, erreur: message });
});

// Formulaire : modifier une réservation
router.post('/reservations/:id/modifier', async function (req, res) {
  const reservation = await Reservation.findById(req.params.id);
  if (!reservation) {
    return res.redirect('/pages/reservations');
  }

  // Vérification des dates
  if (new Date(req.body.endDate) <= new Date(req.body.startDate)) {
    return res.render('reservation-details', {
      reservation: reservation,
      erreur: 'La date de fin doit être après la date de début'
    });
  }

  reservation.clientName = req.body.clientName;
  reservation.boatName = req.body.boatName;
  reservation.startDate = req.body.startDate;
  reservation.endDate = req.body.endDate;
  await reservation.save();

  res.redirect('/pages/reservations');
});

// Formulaire : supprimer une réservation
router.post('/reservations/:id/supprimer', async function (req, res) {
  await Reservation.findByIdAndDelete(req.params.id);
  res.redirect('/pages/reservations');
});

// ===== UTILISATEURS =====

// Page : liste des utilisateurs (sans les mots de passe)
router.get('/users', async function (req, res) {
  const users = await User.find().select('-password');
  res.render('users', { users: users, erreur: null, moi: req.user.email });
});

// Page : détails d'un utilisateur (avec le formulaire de modification)
router.get('/users/:email', async function (req, res) {
  const user = await User.findOne({ email: req.params.email }).select('-password');
  if (!user) {
    return res.redirect('/pages/users');
  }
  res.render('user-details', { utilisateur: user, erreur: null });
});

// Formulaire : créer un utilisateur
router.post('/users', async function (req, res) {
  let message = null;

  if (req.body.password.length < 8) {
    message = 'Le mot de passe doit faire au moins 8 caractères';
  } else {
    try {
      const motDePasseCrypte = await bcrypt.hash(req.body.password, 10);
      await User.create({
        username: req.body.username,
        email: req.body.email,
        password: motDePasseCrypte
      });
      return res.redirect('/pages/users');
    } catch (erreur) {
      message = erreur.message;
      if (erreur.code === 11000) {
        message = 'Cet email est déjà utilisé';
      }
    }
  }

  const users = await User.find().select('-password');
  res.render('users', { users: users, erreur: message, moi: req.user.email });
});

// Formulaire : modifier un utilisateur
router.post('/users/:email/modifier', async function (req, res) {
  const user = await User.findOne({ email: req.params.email });
  if (!user) {
    return res.redirect('/pages/users');
  }

  user.username = req.body.username;
  user.email = req.body.email;

  // Le mot de passe n'est changé que si on en tape un nouveau
  if (req.body.password) {
    if (req.body.password.length < 8) {
      return res.render('user-details', {
        utilisateur: user,
        erreur: 'Le mot de passe doit faire au moins 8 caractères'
      });
    }
    user.password = await bcrypt.hash(req.body.password, 10);
  }

  try {
    await user.save();
    res.redirect('/pages/users');
  } catch (erreur) {
    let message = erreur.message;
    if (erreur.code === 11000) {
      message = 'Cet email est déjà utilisé';
    }
    res.render('user-details', { utilisateur: user, erreur: message });
  }
});

// Formulaire : supprimer un utilisateur
router.post('/users/:email/supprimer', async function (req, res) {
  // On ne peut pas supprimer son propre compte
  if (req.params.email !== req.user.email) {
    await User.findOneAndDelete({ email: req.params.email });
  }
  res.redirect('/pages/users');
});
module.exports = router;