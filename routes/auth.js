/**
 * @file Routes de connexion et de déconnexion.
 * @module routes/auth
 */

const express = require('express');
const authController = require('../controllers/authController');

const router = express.Router();

router.post('/login', authController.login);
router.get('/logout', authController.logout);

module.exports = router;
