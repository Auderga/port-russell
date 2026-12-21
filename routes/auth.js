const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// POST /login : connexion
router.post('/login', async function (req, res) {
  try {
    // On cherche l'utilisateur grâce à son email
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.render('index', { erreur: 'Email ou mot de passe incorrect' });
    }

    // On compare le mot de passe tapé avec celui crypté dans la base
    const motDePasseOk = await bcrypt.compare(req.body.password, user.password);
    if (!motDePasseOk) {
      return res.render('index', { erreur: 'Email ou mot de passe incorrect' });
    }

    // On crée le badge (valable 24 heures)
    const token = jwt.sign(
      { id: user._id, username: user.username, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    // On range le badge dans un cookie, puis direction le tableau de bord
    res.cookie('token', token, { httpOnly: true });
    res.redirect('/dashboard');
  } catch (erreur) {
    res.render('index', { erreur: 'Une erreur est survenue' });
  }
});

// GET /logout : déconnexion
router.get('/logout', function (req, res) {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;