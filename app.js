/**
 * @file Point d'entrée de l'application : configuration d'Express,
 * branchement des routes et démarrage du serveur.
 * @module app
 */

require('dotenv').config();

const path = require('path');
const express = require('express');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const connecterBaseDeDonnees = require('./config/db');
const documentationApi = require('./docs/swagger');
const { protegerApi, protegerPage } = require('./middleware/auth');
const { routeIntrouvable, gestionnaireErreurs } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const catwaysRoutes = require('./routes/catways');
const usersRoutes = require('./routes/users');
const pagesRoutes = require('./routes/pages');
const pageController = require('./controllers/pageController');
const reservationController = require('./controllers/reservationController');

const app = express();

// Moteur de templates
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Lecture du JSON, des formulaires et des cookies + fichiers statiques (CSS, JS)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ----- Accès libre -----
app.get('/', pageController.accueil);
app.use('/', authRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentationApi));
app.use('/jsdoc', express.static(path.join(__dirname, 'docs', 'jsdoc')));

// ----- Pages web (redirection vers l'accueil si non connecté) -----
app.get('/dashboard', protegerPage, pageController.tableauDeBord);
app.use('/pages', protegerPage, pagesRoutes);

// ----- API (erreur 401 si non connecté) -----
app.use('/catways', protegerApi, catwaysRoutes);
app.get('/reservations', protegerApi, reservationController.listerToutes);
app.use('/users', protegerApi, usersRoutes);

// ----- Erreurs -----
app.use(routeIntrouvable);
app.use(gestionnaireErreurs);

/**
 * Connecte la base de données puis démarre le serveur HTTP.
 *
 * @async
 * @returns {Promise<void>}
 */
async function demarrer() {
  try {
    await connecterBaseDeDonnees(process.env.MONGO_URI);
    const port = process.env.PORT || 3000;
    app.listen(port, function () {
      console.log('Serveur lancé sur http://localhost:' + port);
    });
  } catch (erreur) {
    console.error('Impossible de démarrer le serveur : ' + erreur.message);
    process.exit(1);
  }
}

// Le serveur ne démarre que si on lance ce fichier directement (node app.js)
if (require.main === module) {
  demarrer();
}

module.exports = app;
