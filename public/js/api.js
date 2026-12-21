/**
 * @file Fonctions communes du navigateur : appels asynchrones à l'API et affichage.
 * Chargé sur toutes les pages du tableau de bord.
 */

/**
 * Appelle l'API en JSON et renvoie la réponse.
 * Si l'utilisateur n'est plus connecté (401), il est renvoyé vers l'accueil.
 *
 * @async
 * @param {string} url - Adresse de l'API (ex : '/catways').
 * @param {Object} [options]
 * @param {string} [options.method='GET'] - Verbe HTTP.
 * @param {Object} [options.body] - Données à envoyer (converties en JSON).
 * @returns {Promise<any>} Données renvoyées par l'API.
 * @throws {Error} Avec le message renvoyé par l'API en cas d'erreur.
 */
async function appelApi(url, options = {}) {
  const reponse = await fetch(url, {
    method: options.method || 'GET',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: options.body ? JSON.stringify(options.body) : undefined,
    credentials: 'same-origin'
  });

  if (reponse.status === 401) {
    window.location.href = '/';
    throw new Error('Session expirée, veuillez vous reconnecter');
  }

  const texte = await reponse.text();
  let donnees = null;
  if (texte) {
    try {
      donnees = JSON.parse(texte);
    } catch (e) {
      donnees = null;
    }
  }

  if (!reponse.ok) {
    throw new Error((donnees && donnees.message) || 'Erreur ' + reponse.status);
  }
  return donnees;
}

/**
 * Affiche un message de succès ou d'erreur en haut de la page.
 *
 * @param {string} texte - Message à afficher.
 * @param {('succes'|'erreur')} [type='succes'] - Type de message.
 * @returns {void}
 */
function afficherMessage(texte, type = 'succes') {
  const zone = document.getElementById('message');
  if (!zone) return;
  zone.textContent = texte;
  zone.className = 'message ' + type;
  zone.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/**
 * Protège un texte avant de l'insérer dans du HTML (évite l'injection de code).
 *
 * @param {*} valeur - Texte à protéger.
 * @returns {string} Texte sûr.
 */
function echapper(valeur) {
  const div = document.createElement('div');
  div.textContent = valeur === undefined || valeur === null ? '' : String(valeur);
  return div.innerHTML;
}

/**
 * Formate une date pour l'affichage (jj/mm/aaaa).
 *
 * @param {string} iso - Date au format ISO.
 * @returns {string}
 */
function formaterDate(iso) {
  return new Date(iso).toLocaleDateString('fr-FR', { timeZone: 'UTC' });
}

/**
 * Formate une date pour un champ <input type="date"> (aaaa-mm-jj).
 *
 * @param {string} iso - Date au format ISO.
 * @returns {string}
 */
function datePourChamp(iso) {
  return new Date(iso).toISOString().slice(0, 10);
}

/**
 * Récupère les valeurs d'un formulaire sous forme d'objet.
 *
 * @param {HTMLFormElement} formulaire
 * @returns {Object<string, string>}
 */
function lireFormulaire(formulaire) {
  return Object.fromEntries(new FormData(formulaire).entries());
}
