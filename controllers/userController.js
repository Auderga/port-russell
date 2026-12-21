/**
 * @file Controller des utilisateurs.
 * @module controllers/userController
 */

const userService = require('../services/userService');

/**
 * GET /users : liste les utilisateurs (sans les mots de passe).
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec la liste.
 */
async function lister(req, res, next) {
  try {
    const users = await userService.listerUtilisateurs();
    res.status(200).json(users);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * GET /users/:email : détails d'un utilisateur.
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200, ou 404 si l'utilisateur n'existe pas.
 */
async function detail(req, res, next) {
  try {
    const user = await userService.trouverUtilisateur(req.params.email);
    res.status(200).json(user);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * POST /users : crée un utilisateur.
 *
 * @async
 * @param {express.Request} req - Corps : username, email, password.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 201 avec l'utilisateur créé (sans mot de passe).
 */
async function creer(req, res, next) {
  try {
    const user = await userService.creerUtilisateur(req.body);
    res.status(201).json(user);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * PUT /users/:email : modifie un utilisateur.
 *
 * @async
 * @param {express.Request} req - Corps : username, email, password (facultatifs).
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200 avec l'utilisateur modifié.
 */
async function modifier(req, res, next) {
  try {
    const user = await userService.modifierUtilisateur(req.params.email, req.body);
    res.status(200).json(user);
  } catch (erreur) {
    next(erreur);
  }
}

/**
 * DELETE /users/:email : supprime un utilisateur (pas son propre compte).
 *
 * @async
 * @param {express.Request} req
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>} Réponse 200, ou 403 si on tente de supprimer son propre compte.
 */
async function supprimer(req, res, next) {
  try {
    await userService.supprimerUtilisateur(req.params.email, req.user.email);
    res.status(200).json({ message: 'Utilisateur supprimé' });
  } catch (erreur) {
    next(erreur);
  }
}

module.exports = { lister, detail, creer, modifier, supprimer };
