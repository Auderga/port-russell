/**
 * @file Routes de l'API pour les utilisateurs.
 * @module routes/users
 */

const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

router.get('/', userController.lister);
router.get('/:email', userController.detail);
router.post('/', userController.creer);
router.put('/:email', userController.modifier);
router.delete('/:email', userController.supprimer);

module.exports = router;
