/**
 * @file Tableau de bord : charge les réservations en cours depuis l'API.
 */

/**
 * Charge et affiche les réservations en cours (GET /reservations?enCours=true).
 *
 * @async
 * @returns {Promise<void>}
 */
async function chargerReservationsEnCours() {
  const corps = document.getElementById('reservations-en-cours');
  try {
    const reservations = await appelApi('/reservations?enCours=true');
    if (reservations.length === 0) {
      corps.innerHTML = '<tr><td colspan="6">Aucune réservation en cours aujourd\'hui.</td></tr>';
      return;
    }
    corps.innerHTML = reservations.map(function (r) {
      return '<tr>' +
        '<td>' + echapper(r.catwayNumber) + '</td>' +
        '<td>' + echapper(r.clientName) + '</td>' +
        '<td>' + echapper(r.boatName) + '</td>' +
        '<td>' + formaterDate(r.startDate) + '</td>' +
        '<td>' + formaterDate(r.endDate) + '</td>' +
        '<td><a href="/pages/catways/' + r.catwayNumber + '/reservations/' + r._id + '">Détails</a></td>' +
        '</tr>';
    }).join('');
  } catch (erreur) {
    corps.innerHTML = '<tr><td colspan="6">Impossible de charger les réservations.</td></tr>';
    afficherMessage(erreur.message, 'erreur');
  }
}

chargerReservationsEnCours();
