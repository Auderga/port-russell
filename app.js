const swaggerUi = require('swagger-ui-express');
const documentation = require('./docs/swagger');

const pagesRoutes = require('./routes/pages');
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');

// Les routes
const catwaysRoutes = require('./routes/catways');
const reservationsRoutes = require('./routes/reservations');
const usersRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');

// Le vigile qui vérifie la connexion
const Reservation = require('./models/Reservation');
const verifierConnexion = require('./middleware/auth');

const app = express();

// On utilise EJS pour les pages
app.set('view engine', 'ejs');

// Lire les formulaires, le JSON et les cookies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/pages', verifierConnexion, pagesRoutes);

// Connexion à la base de données
mongoose.connect(process.env.MONGO_URI)
  .then(function () {
    console.log('Connexion à MongoDB réussie');
  })
  .catch(function (erreur) {
    console.log('Erreur de connexion à MongoDB : ' + erreur.message);
  });

// Page d'accueil (accessible à tous)
app.get('/', function (req, res) {
  res.render('index', { erreur: null });
});

// Connexion / déconnexion (accessibles à tous)
app.use('/', authRoutes);
// Documentation de l'API (accessible à tous)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(documentation));

// Tout ce qui suit est protégé par le vigile
// Tableau de bord : on cherche les réservations en cours aujourd'hui
app.get('/dashboard', verifierConnexion, async function (req, res) {
  const aujourdhui = new Date();

  // En cours = commencée avant aujourd'hui ET pas encore terminée
  const reservationsEnCours = await Reservation.find({
    startDate: { $lte: aujourdhui },
    endDate: { $gte: aujourdhui }
  });

  res.render('dashboard', {
    user: req.user,
    date: aujourdhui.toLocaleDateString('fr-FR'),
    reservations: reservationsEnCours
  });
});
app.use('/catways', verifierConnexion, catwaysRoutes);
app.use('/catways', verifierConnexion, reservationsRoutes);
app.use('/users', verifierConnexion, usersRoutes);

// On démarre le serveur
app.listen(process.env.PORT, function () {
  console.log('Serveur lancé sur http://localhost:' + process.env.PORT);
});