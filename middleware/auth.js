/**
 * @file Middlewares d'authentification.
 * - `protegerApi` : pour l'API, renvoie une erreur 401 si l'utilisateur n'est pas connecté.
 * - `protegerPage` : pour les pages web, redirige vers l'accueil si l'utilisateur n'est pas connecté.
 * @module middleware/auth
 */

const authService = require('../services/authService');

/**
 * Récupère le jeton JWT de la requête :
 * dans l'en-tête `Authorization: Bearer <jeton>` ou dans le cookie `token`.
 *
 * @param {express.Request} req
 * @returns {string|undefined} Le jeton, ou undefined s'il n'y en a pas.
 */
function lireJeton(req) {
  const entete = req.headers.authorization;
  if (entete && entete.startsWith('Bearer ')) {
    return entete.slice(7);
  }
  return req.cookies ? req.cookies.token : undefined;
}

/**
 * Protège les routes de l'API : 401 si le jeton est absent, invalide ou expiré.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {void}
 */
function protegerApi(req, res, next) {
  const jeton = lireJeton(req);
  if (!jeton) {
    return res.status(401).json({ message: 'Authentification requise' });
  }
  try {
    req.user = authService.verifierJeton(jeton);
    return next();
  } catch (erreur) {
    return res.status(401).json({ message: 'Session invalide ou expirée, veuillez vous reconnecter' });
  }
}

/**
 * Protège les pages web : redirige vers l'accueil si l'utilisateur n'est pas connecté.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {void}
 */
function protegerPage(req, res, next) {
  const jeton = lireJeton(req);
  if (!jeton) {
    return res.redirect('/');
  }
  try {
    req.user = authService.verifierJeton(jeton);
    return next();
  } catch (erreur) {
    res.clearCookie('token');
    return res.redirect('/');
  }
}

module.exports = { lireJeton, protegerApi, protegerPage };
