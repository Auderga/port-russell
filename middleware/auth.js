const jwt = require('jsonwebtoken');

// Vérifie que l'utilisateur est connecté avant de le laisser passer
function verifierConnexion(req, res, next) {
  const token = req.cookies.token;

  // Pas de badge : retour à la page d'accueil
  if (!token) {
    return res.redirect('/');
  }

  try {
    // On vérifie que le badge est valide et on récupère les infos de l'utilisateur
    const infos = jwt.verify(token, process.env.JWT_SECRET);
    req.user = infos;
    next(); // On le laisse passer
  } catch (erreur) {
    // Badge faux ou expiré : on le supprime et retour à l'accueil
    res.clearCookie('token');
    res.redirect('/');
  }
}

module.exports = verifierConnexion;