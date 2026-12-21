/**
 * @file Page de détails d'un utilisateur : affichage, modification, suppression.
 */

const pageUser = document.getElementById('page-user');
let emailActuel = pageUser.dataset.email;

/**
 * Charge l'utilisateur (GET /users/:email) et remplit la page.
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerUtilisateur() {
  try {
    const u = await appelApi('/users/' + encodeURIComponent(emailActuel));
    document.getElementById('detail-username').textContent = u.username;
    document.getElementById('detail-email').textContent = u.email;
    document.getElementById('username').value = u.username;
    document.getElementById('email').value = u.email;
    document.getElementById('password').value = '';
    document.getElementById('bouton-supprimer').hidden = (u.email === pageUser.dataset.moi);
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
}

// Modification (PUT /users/:email) ; le mot de passe n'est envoyé que s'il est rempli
document.getElementById('form-modification').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  const donnees = lireFormulaire(evenement.target);
  if (!donnees.password) delete donnees.password;
  try {
    const u = await appelApi('/users/' + encodeURIComponent(emailActuel), { method: 'PUT', body: donnees });
    emailActuel = u.email;
    history.replaceState(null, '', '/pages/users/' + encodeURIComponent(u.email));
    afficherMessage('Utilisateur modifié.');
    chargerUtilisateur();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

// Suppression (DELETE /users/:email)
document.getElementById('bouton-supprimer').addEventListener('click', async function () {
  if (!confirm('Supprimer cet utilisateur ?')) return;
  try {
    await appelApi('/users/' + encodeURIComponent(emailActuel), { method: 'DELETE' });
    window.location.href = '/pages/users';
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerUtilisateur();
