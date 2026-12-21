/**
 * @file Page de détails d'une réservation : affichage, modification, suppression.
 */

const pageReservation = document.getElementById('page-reservation');
const urlReservation = '/catways/' + pageReservation.dataset.catway +
  '/reservations/' + pageReservation.dataset.reservation;

/**
 * Charge la réservation (GET /catways/:id/reservations/:idReservation) et remplit la page.
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerReservation() {
  try {
    const r = await appelApi(urlReservation);
    document.getElementById('detail-client').textContent = r.clientName;
    document.getElementById('detail-bateau').textContent = r.boatName;
    document.getElementById('detail-periode').textContent =
      'du ' + formaterDate(r.startDate) + ' au ' + formaterDate(r.endDate);

    document.getElementById('clientName').value = r.clientName;
    document.getElementById('boatName').value = r.boatName;
    document.getElementById('startDate').value = datePourChamp(r.startDate);
    document.getElementById('endDate').value = datePourChamp(r.endDate);
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
}

// Modification (PUT)
document.getElementById('form-modification').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  try {
    await appelApi(urlReservation, { method: 'PUT', body: lireFormulaire(evenement.target) });
    afficherMessage('Réservation modifiée.');
    chargerReservation();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

// Suppression (DELETE)
document.getElementById('bouton-supprimer').addEventListener('click', async function () {
  if (!confirm('Supprimer cette réservation ?')) return;
  try {
    await appelApi(urlReservation, { method: 'DELETE' });
    window.location.href = '/pages/reservations';
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerReservation();
