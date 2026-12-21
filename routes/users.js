const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');

// GET /users : lister tous les utilisateurs (sans les mots de passe)
router.get('/', async function (req, res) {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

// GET /users/:email : voir un utilisateur
router.get('/:email', async function (req, res) {
  try {
    const user = await User.findOne({ email: req.params.email }).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    res.json(user);
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

// POST /users : créer un utilisateur
router.post('/', async function (req, res) {
  try {
    // On vérifie la longueur du mot de passe AVANT de le crypter
    if (!req.body.password || req.body.password.length < 8) {
      return res.status(400).json({ message: 'Le mot de passe doit faire au moins 8 caractères' });
    }

    // On crypte le mot de passe
    const motDePasseCrypte = await bcrypt.hash(req.body.password, 10);

    const nouvelUser = new User({
      username: req.body.username,
      email: req.body.email,
      password: motDePasseCrypte
    });
    await nouvelUser.save();

    res.status(201).json({
      username: nouvelUser.username,
      email: nouvelUser.email
    });
  } catch (erreur) {
    // Code 11000 = cet email existe déjà
    if (erreur.code === 11000) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    res.status(400).json({ message: erreur.message });
  }
});

// PUT /users/:email : modifier un utilisateur
router.put('/:email', async function (req, res) {
  try {
    const user = await User.findOne({ email: req.params.email });
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    if (req.body.username) user.username = req.body.username;
    if (req.body.email) user.email = req.body.email;

    // Si un nouveau mot de passe est envoyé, on le vérifie puis on le crypte
    if (req.body.password) {
      if (req.body.password.length < 8) {
        return res.status(400).json({ message: 'Le mot de passe doit faire au moins 8 caractères' });
      }
      user.password = await bcrypt.hash(req.body.password, 10);
    }

    await user.save();
    res.json({ username: user.username, email: user.email });
  } catch (erreur) {
    if (erreur.code === 11000) {
      return res.status(400).json({ message: 'Cet email est déjà utilisé' });
    }
    res.status(400).json({ message: erreur.message });
  }
});

// DELETE /users/:email : supprimer un utilisateur
router.delete('/:email', async function (req, res) {
  try {
    const user = await User.findOneAndDelete({ email: req.params.email });
    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    res.json({ message: 'Utilisateur supprimé' });
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

module.exports = router;