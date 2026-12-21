/**
 * @file Page de gestion des catways : liste, création, modification de l'état, suppression.
 */

const corpsCatways = document.getElementById('liste-catways');

/**
 * Charge et affiche tous les catways (GET /catways).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerCatways() {
  try {
    const catways = await appelApi('/catways');
    if (catways.length === 0) {
      corpsCatways.innerHTML = '<tr><td colspan="4">Aucun catway.</td></tr>';
      return;
    }
    corpsCatways.innerHTML = catways.map(function (c) {
      return '<tr>' +
        '<td>' + echapper(c.catwayNumber) + '</td>' +
        '<td>' + echapper(c.catwayType) + '</td>' +
        '<td><form class="form-etat en-ligne" data-numero="' + c.catwayNumber + '">' +
          '<input type="text" name="catwayState" value="' + echapper(c.catwayState) + '" minlength="2" maxlength="500" required>' +
          '<button type="submit">Modifier</button></form></td>' +
        '<td class="actions">' +
          '<a href="/pages/catways/' + c.catwayNumber + '">Détails</a>' +
          '<button class="danger bouton-supprimer" data-numero="' + c.catwayNumber + '">Supprimer</button>' +
        '</td>' +
        '</tr>';
    }).join('');
  } catch (erreur) {
    corpsCatways.innerHTML = '<tr><td colspan="4">Impossible de charger les catways.</td></tr>';
    afficherMessage(erreur.message, 'erreur');
  }
}

// Création d'un catway (POST /catways)
document.getElementById('form-creation').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  const donnees = lireFormulaire(evenement.target);
  donnees.catwayNumber = Number(donnees.catwayNumber);
  try {
    await appelApi('/catways', { method: 'POST', body: donnees });
    afficherMessage('Catway n°' + donnees.catwayNumber + ' ajouté.');
    evenement.target.reset();
    chargerCatways();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

// Modification de l'état (PUT /catways/:id) et suppression (DELETE /catways/:id)
corpsCatways.addEventListener('submit', async function (evenement) {
  if (!evenement.target.classList.contains('form-etat')) return;
  evenement.preventDefault();
  const numero = evenement.target.dataset.numero;
  try {
    await appelApi('/catways/' + numero, { method: 'PUT', body: lireFormulaire(evenement.target) });
    afficherMessage('État du catway n°' + numero + ' modifié.');
    chargerCatways();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

corpsCatways.addEventListener('click', async function (evenement) {
  if (!evenement.target.classList.contains('bouton-supprimer')) return;
  const numero = evenement.target.dataset.numero;
  if (!confirm('Supprimer le catway n°' + numero + ' ?')) return;
  try {
    await appelApi('/catways/' + numero, { method: 'DELETE' });
    afficherMessage('Catway n°' + numero + ' supprimé.');
    chargerCatways();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerCatways();
