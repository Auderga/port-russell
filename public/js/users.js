/**
 * @file Page de gestion des utilisateurs : liste, création, suppression.
 */

const corpsUsers = document.getElementById('liste-users');
const emailConnecte = document.getElementById('page-users').dataset.moi;

/**
 * Charge et affiche les utilisateurs (GET /users).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerUtilisateurs() {
  try {
    const users = await appelApi('/users');
    corpsUsers.innerHTML = users.map(function (u) {
      const lien = '/pages/users/' + encodeURIComponent(u.email);
      const supprimer = u.email === emailConnecte
        ? '<span class="aide">(vous)</span>'
        : '<button class="danger bouton-supprimer" data-email="' + echapper(u.email) + '">Supprimer</button>';
      return '<tr>' +
        '<td>' + echapper(u.username) + '</td>' +
        '<td>' + echapper(u.email) + '</td>' +
        '<td class="actions"><a href="' + lien + '">Détails / Modifier</a>' + supprimer + '</td>' +
        '</tr>';
    }).join('');
  } catch (erreur) {
    corpsUsers.innerHTML = '<tr><td colspan="3">Impossible de charger les utilisateurs.</td></tr>';
    afficherMessage(erreur.message, 'erreur');
  }
}

// Création (POST /users)
document.getElementById('form-creation').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  try {
    const user = await appelApi('/users', { method: 'POST', body: lireFormulaire(evenement.target) });
    afficherMessage('Utilisateur ' + user.username + ' ajouté.');
    evenement.target.reset();
    chargerUtilisateurs();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

// Suppression (DELETE /users/:email)
corpsUsers.addEventListener('click', async function (evenement) {
  if (!evenement.target.classList.contains('bouton-supprimer')) return;
  const email = evenement.target.dataset.email;
  if (!confirm('Supprimer l\'utilisateur ' + email + ' ?')) return;
  try {
    await appelApi('/users/' + encodeURIComponent(email), { method: 'DELETE' });
    afficherMessage('Utilisateur supprimé.');
    chargerUtilisateurs();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerUtilisateurs();
