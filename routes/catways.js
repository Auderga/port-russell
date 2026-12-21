const express = require('express');
const router = express.Router();
const Catway = require('../models/Catway');

// GET /catways : lister tous les catways
router.get('/', async function (req, res) {
  try {
    const catways = await Catway.find().sort({ catwayNumber: 1 });
    res.json(catways);
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

// GET /catways/:id : voir un catway grâce à son numéro
router.get('/:id', async function (req, res) {
  try {
    const catway = await Catway.findOne({ catwayNumber: req.params.id });
    if (!catway) {
      return res.status(404).json({ message: 'Catway introuvable' });
    }
    res.json(catway);
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

// POST /catways : créer un nouveau catway
router.post('/', async function (req, res) {
  try {
    const nouveauCatway = new Catway({
      catwayNumber: req.body.catwayNumber,
      catwayType: req.body.catwayType,
      catwayState: req.body.catwayState
    });
    await nouveauCatway.save();
    res.status(201).json(nouveauCatway);
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

// PUT /catways/:id : modifier seulement l'état du catway
// (le numéro et le type ne doivent pas être modifiables)
router.put('/:id', async function (req, res) {
  try {
    const catway = await Catway.findOne({ catwayNumber: req.params.id });
    if (!catway) {
      return res.status(404).json({ message: 'Catway introuvable' });
    }
    catway.catwayState = req.body.catwayState;
    await catway.save();
    res.json(catway);
  } catch (erreur) {
    res.status(400).json({ message: erreur.message });
  }
});

// DELETE /catways/:id : supprimer un catway
router.delete('/:id', async function (req, res) {
  try {
    const catway = await Catway.findOneAndDelete({ catwayNumber: req.params.id });
    if (!catway) {
      return res.status(404).json({ message: 'Catway introuvable' });
    }
    res.json({ message: 'Catway supprimé' });
  } catch (erreur) {
    res.status(500).json({ message: erreur.message });
  }
});

module.exports = router;