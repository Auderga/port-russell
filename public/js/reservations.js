/**
 * @file Page de gestion des réservations : liste, création, suppression.
 */

const corpsReservations = document.getElementById('liste-reservations');

/**
 * Remplit la liste déroulante des catways (GET /catways).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerCatwaysDansLaListe() {
  try {
    const catways = await appelApi('/catways');
    document.getElementById('catwayNumber').innerHTML = catways.map(function (c) {
      return '<option value="' + c.catwayNumber + '">n°' + c.catwayNumber + ' (' + echapper(c.catwayType) + ')</option>';
    }).join('');
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
}

/**
 * Charge et affiche toutes les réservations (GET /reservations).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerReservations() {
  try {
    const reservations = await appelApi('/reservations');
    if (reservations.length === 0) {
      corpsReservations.innerHTML = '<tr><td colspan="6">Aucune réservation.</td></tr>';
      return;
    }
    corpsReservations.innerHTML = reservations.map(function (r) {
      return '<tr>' +
        '<td>' + echapper(r.catwayNumber) + '</td>' +
        '<td>' + echapper(r.clientName) + '</td>' +
        '<td>' + echapper(r.boatName) + '</td>' +
        '<td>' + formaterDate(r.startDate) + '</td>' +
        '<td>' + formaterDate(r.endDate) + '</td>' +
        '<td class="actions">' +
          '<a href="/pages/catways/' + r.catwayNumber + '/reservations/' + r._id + '">Détails / Modifier</a>' +
          '<button class="danger bouton-supprimer" data-catway="' + r.catwayNumber + '" data-id="' + r._id + '">Supprimer</button>' +
        '</td>' +
        '</tr>';
    }).join('');
  } catch (erreur) {
    corpsReservations.innerHTML = '<tr><td colspan="6">Impossible de charger les réservations.</td></tr>';
    afficherMessage(erreur.message, 'erreur');
  }
}

// Création (POST /catways/:id/reservations)
document.getElementById('form-creation').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  const donnees = lireFormulaire(evenement.target);
  try {
    await appelApi('/catways/' + donnees.catwayNumber + '/reservations', {
      method: 'POST',
      body: {
        clientName: donnees.clientName,
        boatName: donnees.boatName,
        startDate: donnees.startDate,
        endDate: donnees.endDate
      }
    });
    afficherMessage('Réservation ajoutée sur le catway n°' + donnees.catwayNumber + '.');
    evenement.target.reset();
    chargerReservations();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

// Suppression (DELETE /catways/:id/reservations/:idReservation)
corpsReservations.addEventListener('click', async function (evenement) {
  if (!evenement.target.classList.contains('bouton-supprimer')) return;
  if (!confirm('Supprimer cette réservation ?')) return;
  const { catway, id } = evenement.target.dataset;
  try {
    await appelApi('/catways/' + catway + '/reservations/' + id, { method: 'DELETE' });
    afficherMessage('Réservation supprimée.');
    chargerReservations();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerCatwaysDansLaListe();
chargerReservations();
