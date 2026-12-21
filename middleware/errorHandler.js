/**
 * @file Gestion centralisée des erreurs : transforme chaque erreur en réponse JSON
 * avec le bon code HTTP et un message clair.
 * @module middleware/errorHandler
 */

/**
 * Middleware pour les adresses qui n'existent pas (404).
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void}
 */
function routeIntrouvable(req, res) {
  res.status(404).json({ message: 'Ressource introuvable' });
}

/**
 * Middleware de gestion des erreurs.
 *
 * - Erreur de validation Mongoose → 400 avec la liste des problèmes.
 * - Valeur au mauvais format → 400.
 * - Doublon (email ou numéro de catway déjà utilisé) → 409.
 * - Erreur « métier » (HttpError) → son propre code.
 * - Tout le reste → 500.
 *
 * @param {Error} erreur
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {void}
 */
// eslint-disable-next-line no-unused-vars
function gestionnaireErreurs(erreur, req, res, next) {
  let statut = erreur.status || 500;
  let message = erreur.message || 'Erreur interne du serveur';

  if (erreur.name === 'ValidationError') {
    statut = 400;
    message = Object.values(erreur.errors).map(function (e) {
      return e.name === 'CastError' ? 'Valeur invalide pour le champ ' + e.path : e.message;
    }).join(' ; ');
  } else if (erreur.name === 'CastError') {
    statut = 400;
    message = 'Valeur invalide pour le champ ' + erreur.path;
  } else if (erreur.code === 11000) {
    statut = 409;
    const champ = Object.keys(erreur.keyValue || {})[0];
    if (champ === 'email') message = 'Cet email est déjà utilisé';
    else if (champ === 'catwayNumber') message = 'Ce numéro de catway existe déjà';
    else message = 'Cette valeur existe déjà';
  } else if (erreur.type === 'entity.parse.failed') {
    statut = 400;
    message = 'Le corps de la requête doit être un JSON valide';
  }

  if (statut === 500) {
    console.error(erreur);
    message = 'Erreur interne du serveur';
  }

  res.status(statut).json({ message: message });
}

module.exports = { routeIntrouvable, gestionnaireErreurs };
