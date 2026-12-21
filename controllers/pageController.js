/**
 * @file Controller des pages web (EJS).
 * Les pages n'affichent qu'une structure : les données sont chargées
 * par des appels asynchrones à l'API (fichiers du dossier public/js).
 * @module controllers/pageController
 */

/**
 * GET / : page d'accueil (présentation, connexion, lien vers la documentation).
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function accueil(req, res) {
  res.render('index', { erreur: null });
}

/**
 * GET /dashboard : tableau de bord de l'utilisateur connecté.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function tableauDeBord(req, res) {
  const dateDuJour = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Martinique'
  });
  res.render('dashboard', { user: req.user, dateDuJour: dateDuJour });
}

/**
 * GET /pages/catways : page de gestion des catways.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageCatways(req, res) {
  res.render('catways', { user: req.user });
}

/**
 * GET /pages/catways/:id : page de détails d'un catway.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageCatwayDetails(req, res) {
  res.render('catway-details', { user: req.user, catwayId: req.params.id });
}

/**
 * GET /pages/reservations : page de gestion des réservations.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageReservations(req, res) {
  res.render('reservations', { user: req.user });
}

/**
 * GET /pages/catways/:id/reservations/:idReservation : détails d'une réservation.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageReservationDetails(req, res) {
  res.render('reservation-details', {
    user: req.user,
    catwayId: req.params.id,
    idReservation: req.params.idReservation
  });
}

/**
 * GET /pages/users : page de gestion des utilisateurs.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageUsers(req, res) {
  res.render('users', { user: req.user });
}

/**
 * GET /pages/users/:email : détails d'un utilisateur.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function pageUserDetails(req, res) {
  res.render('user-details', { user: req.user, emailUtilisateur: req.params.email });
}

module.exports = {
  accueil,
  tableauDeBord,
  pageCatways,
  pageCatwayDetails,
  pageReservations,
  pageReservationDetails,
  pageUsers,
  pageUserDetails
};
