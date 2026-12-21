/**
 * @file Erreur HTTP personnalisée.
 * @module utils/HttpError
 */

/**
 * Erreur qui porte un code de statut HTTP.
 * Les services la lancent, et le gestionnaire d'erreurs la transforme en réponse JSON.
 *
 * @extends Error
 * @example
 * throw new HttpError(404, 'Catway introuvable');
 */
class HttpError extends Error {
  /**
   * @param {number} status - Code de statut HTTP (ex : 400, 404, 409).
   * @param {string} message - Message lisible renvoyé à l'utilisateur.
   */
  constructor(status, message) {
    super(message);
    this.name = 'HttpError';
    /** @type {number} */
    this.status = status;
  }
}

module.exports = HttpError;
