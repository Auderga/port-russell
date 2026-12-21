/**
 * @file Controller des catways : reçoit la requête, appelle le service et renvoie la réponse.
 * @module controllers/catwayController
 */

const catwayService = require('../services/catwayService');

/**
 * GET /catways : liste tous les catways.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec la liste des catways.
 */
async function lister(req, res, next) {
  try {
    const catways = await catwayService.listerCatways();
    res.status(200).json(catways);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * GET /catways/:id : renvoie les détails d'un catway.
 *
 * @async
 * @param {express.Request} req - `req.params.id` = numéro du catway.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200, ou 404 si le catway n'existe pas.
 */
async function detail(req, res, next) {
  try {
    const catway = await catwayService.trouverCatway(req.params.id);
    res.status(200).json(catway);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * POST /catways : crée un catway.
 *
 * @async
 * @param {express.Request} req - Corps : catwayNumber, catwayType, catwayState.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 201 avec le catway créé.
 */
async function creer(req, res, next) {
  try {
    const catway = await catwayService.creerCatway(req.body);
    res.status(201).json(catway);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * PUT /catways/:id : modifie l'état d'un catway.
 *
 * @async
 * @param {express.Request} req - Corps : catwayState.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec le catway modifié.
 */
async function modifier(req, res, next) {
  try {
    const catway = await catwayService.modifierEtatCatway(req.params.id, req.body);
    res.status(200).json(catway);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * DELETE /catways/:id : supprime un catway.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec un message de confirmation.
 */
async function supprimer(req, res, next) {
  try {
    await catwayService.supprimerCatway(req.params.id);
    res.status(200).json({ message: 'Catway supprimé' });
  } catch (erreur) {
    next(erreur);
  }
}

module.exports = { lister, detail, creer, modifier, supprimer };
