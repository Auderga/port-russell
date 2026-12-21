/**
 * @file Page de détails d'un catway : informations, modification de l'état, réservations.
 */

const numeroCatway = document.getElementById('page-catway').dataset.catway;

/**
 * Charge le catway (GET /catways/:id) et ses réservations (GET /catways/:id/reservations).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerCatway() {
  try {
    const catway = await appelApi('/catways/' + numeroCatway);
    document.getElementById('detail-type').textContent = catway.catwayType;
    document.getElementById('detail-etat').textContent = catway.catwayState;
    document.getElementById('catwayState').value = catway.catwayState;

    const reservations = await appelApi('/catways/' + numeroCatway + '/reservations');
    const corps = document.getElementById('reservations-catway');
    corps.innerHTML = reservations.length === 0
      ? '<tr><td colspan="5">Aucune réservation pour ce catway.</td></tr>'
      : reservations.map(function (r) {
        return '<tr>' +
          '<td>' + echapper(r.clientName) + '</td>' +
          '<td>' + echapper(r.boatName) + '</td>' +
          '<td>' + formaterDate(r.startDate) + '</td>' +
          '<td>' + formaterDate(r.endDate) + '</td>' +
          '<td><a href="/pages/catways/' + numeroCatway + '/reservations/' + r._id + '">Détails</a></td>' +
          '</tr>';
      }).join('');
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
}

// Modification de l'état (PUT /catways/:id)
document.getElementById('form-etat').addEventListener('submit', async function (evenement) {
  evenement.preventDefault();
  try {
    await appelApi('/catways/' + numeroCatway, { method: 'PUT', body: lireFormulaire(evenement.target) });
    afficherMessage('État du catway modifié.');
    chargerCatway();
  } catch (erreur) {
    afficherMessage(erreur.message, 'erreur');
  }
});

chargerCatway();
