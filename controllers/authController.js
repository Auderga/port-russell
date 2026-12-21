/**
 * @file Controller de l'authentification (connexion et déconnexion).
 * @module controllers/authController
 */

const authService = require('../services/authService');

/** Options du cookie qui contient le jeton de connexion. */
const OPTIONS_COOKIE = {
  httpOnly: true,
  sameSite: 'lax',
  maxAge: 24 * 60 * 60 * 1000
};

/**
 * POST /login : connecte un utilisateur.
 *
 * - Depuis le formulaire de la page d'accueil : redirige vers le tableau de bord,
 *   ou réaffiche la page avec un message d'erreur (statut 401).
 * - Depuis l'API (corps JSON) : renvoie 200 avec le jeton, ou une erreur JSON.
 *
 * @async
 * @param {express.Request} req - Corps : email, password.
 * @param {express.Response} res
 * @param {express.NextFunction} next
 * @returns {Promise<void>}
 */
async function login(req, res, next) {
  const appelApi = req.is('application/json');
  try {
    const user = await authService.authentifier(req.body.email, req.body.password);
    const jeton = authService.genererJeton(user);
    res.cookie('token', jeton, OPTIONS_COOKIE);

    if (appelApi) {
      return res.status(200).json({ message: 'Connexion réussie', token: jeton });
    }
    return res.redirect('/dashboard');
  } catch (erreur) {
    if (appelApi) {
      return next(erreur);
    }
    const statut = erreur.status || 500;
    const message = statut === 500 ? 'Une erreur est survenue, veuillez réessayer' : erreur.message;
    return res.status(statut).render('index', { erreur: message });
  }
}

/**
 * GET /logout : déconnecte l'utilisateur en supprimant son jeton.
 *
 * @param {express.Request} req
 * @param {express.Response} res
 * @returns {void} Redirection vers l'accueil (ou 200 en JSON pour l'API).
 */
function logout(req, res) {
  res.clearCookie('token');
  if (req.accepts(['html', 'json']) === 'json') {
    return res.status(200).json({ message: 'Déconnexion réussie' });
  }
  return res.redirect('/');
}

module.exports = { login, logout };
