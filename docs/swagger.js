/**
 * @file Documentation de l'API au format OpenAPI 3 (affichée par Swagger UI sur /api-docs).
 * @module docs/swagger
 */
const documentation = {
  openapi: '3.0.0',
  info: {
    title: 'API du Port de plaisance Russell',
    version: '1.0.0',
    description: "API privée de la capitainerie pour gérer les catways, les réservations et les utilisateurs. Toutes les routes (sauf /login) nécessitent d'être connecté : soit avec le cookie posé à la connexion, soit avec l'en-tête Authorization: Bearer <jeton>. Pour tester ici : appelez POST /login avec un corps JSON, copiez le jeton reçu, puis cliquez sur « Authorize ». Sans connexion, l'API répond 401."
  },

  components: {
    // Authentification : le badge (token) est rangé dans un cookie
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'token' },
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },

    // Réponses communes
    responses: {
      NonAuthentifie: {
        description: 'Non authentifié : jeton absent, invalide ou expiré',
        content: { 'application/json': { example: { message: 'Authentification requise' } } }
      }
    },

    // Les paramètres qui reviennent souvent
    parameters: {
      catwayId: {
        name: 'id', in: 'path', required: true,
        description: 'Numéro du catway',
        schema: { type: 'integer', example: 1 }
      },
      idReservation: {
        name: 'idReservation', in: 'path', required: true,
        description: 'Identifiant de la réservation',
        schema: { type: 'string', example: '6b294568fc06218eb070ee50' }
      },
      email: {
        name: 'email', in: 'path', required: true,
        description: "Email de l'utilisateur",
        schema: { type: 'string', example: 'admin@exemple.fr' }
      }
    },

    // À quoi ressemblent les données
    schemas: {
      Catway: {
        type: 'object',
        properties: {
          catwayNumber: { type: 'integer', example: 1 },
          catwayType: { type: 'string', enum: ['long', 'short'], example: 'short' },
          catwayState: { type: 'string', example: 'bon état' }
        }
      },
      Reservation: {
        type: 'object',
        properties: {
          catwayNumber: { type: 'integer', example: 1 },
          clientName: { type: 'string', example: 'Jean Dupont' },
          boatName: { type: 'string', example: 'Le Marin' },
          startDate: { type: 'string', format: 'date', example: '2026-12-21' },
          endDate: { type: 'string', format: 'date', example: '2026-12-28' }
        }
      },
      User: {
        type: 'object',
        properties: {
          username: { type: 'string', example: 'admin' },
          email: { type: 'string', example: 'admin@exemple.fr' },
          password: { type: 'string', example: 'MotDePasse123', description: '8 caractères minimum, au moins une lettre et un chiffre (jamais renvoyé par l\'API)' }
        }
      }
    }
  },

  // Par défaut, toutes les routes demandent d'être connecté
  security: [{ cookieAuth: [] }, { bearerAuth: [] }],

  paths: {
    // ===== CONNEXION =====
    '/login': {
      post: {
        tags: ['Connexion'],
        summary: 'Se connecter',
        security: [],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'utilisateur@exemple.fr' },
                  password: { type: 'string', example: 'MotDePasse123' }
                }
              }
            },
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' }
                }
              }
            }
          }
        },
        responses: {
          200: {
            description: 'Connexion réussie (appel JSON) : le jeton est renvoyé et posé dans un cookie',
            content: { 'application/json': { example: { message: 'Connexion réussie', token: 'eyJhbGciOi...' } } }
          },
          302: { description: 'Connexion réussie depuis le formulaire : redirection vers le tableau de bord' },
          400: { description: 'Email ou mot de passe manquant' },
          401: { description: 'Email ou mot de passe incorrect' }
        }
      }
    },
    '/logout': {
      get: {
        tags: ['Connexion'],
        summary: 'Se déconnecter',
        security: [],
        responses: {
          200: { description: 'Déconnexion réussie (appel JSON)' },
          302: { description: "Déconnexion : redirection vers la page d'accueil" }
        }
      }
    },

    // ===== LISTE GLOBALE DES RÉSERVATIONS =====
    '/reservations': {
      get: {
        tags: ['Réservations'],
        summary: 'Lister toutes les réservations (tous catways)',
        parameters: [{
          name: 'enCours', in: 'query', required: false,
          description: 'Mettre "true" pour ne garder que les réservations en cours aujourd\'hui',
          schema: { type: 'string', enum: ['true', 'false'] }
        }],
        responses: { 200: { description: 'Liste des réservations' } }
      }
    },

    // ===== CATWAYS =====
    '/catways': {
      get: {
        tags: ['Catways'],
        summary: 'Lister tous les catways',
        responses: { 200: { description: 'Liste des catways' } }
      },
      post: {
        tags: ['Catways'],
        summary: 'Créer un catway',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Catway' } } }
        },
        responses: {
          201: { description: 'Catway créé' },
          400: { description: 'Données invalides' },
          409: { description: 'Ce numéro de catway existe déjà' }
        }
      }
    },
    '/catways/{id}': {
      get: {
        tags: ['Catways'],
        summary: "Voir les détails d'un catway",
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        responses: {
          200: { description: 'Détails du catway' },
          404: { description: 'Catway introuvable' }
        }
      },
      put: {
        tags: ['Catways'],
        summary: "Modifier l'état d'un catway (le numéro et le type ne sont pas modifiables)",
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', properties: { catwayState: { type: 'string', example: 'à repeindre' } } }
            }
          }
        },
        responses: {
          200: { description: 'Catway modifié' },
          404: { description: 'Catway introuvable' }
        }
      },
      delete: {
        tags: ['Catways'],
        summary: 'Supprimer un catway (impossible s\'il a des réservations en cours ou à venir)',
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        responses: {
          200: { description: 'Catway supprimé' },
          404: { description: 'Catway introuvable' },
          409: { description: 'Le catway a des réservations en cours ou à venir' }
        }
      }
    },

    // ===== RÉSERVATIONS =====
    '/catways/{id}/reservations': {
      get: {
        tags: ['Réservations'],
        summary: "Lister les réservations d'un catway",
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        responses: { 200: { description: 'Liste des réservations' } }
      },
      post: {
        tags: ['Réservations'],
        summary: 'Créer une réservation sur un catway',
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Reservation' } } }
        },
        responses: {
          201: { description: 'Réservation créée' },
          400: { description: 'Données invalides (ex : date de fin avant la date de début)' },
          404: { description: 'Catway introuvable' },
          409: { description: 'Catway déjà réservé sur cette période' }
        }
      }
    },
    '/catways/{id}/reservations/{idReservation}': {
      get: {
        tags: ['Réservations'],
        summary: "Voir les détails d'une réservation",
        parameters: [
          { $ref: '#/components/parameters/catwayId' },
          { $ref: '#/components/parameters/idReservation' }
        ],
        responses: {
          200: { description: 'Détails de la réservation' },
          404: { description: 'Réservation introuvable' }
        }
      },
      put: {
        tags: ['Réservations'],
        summary: 'Modifier une réservation',
        parameters: [
          { $ref: '#/components/parameters/catwayId' },
          { $ref: '#/components/parameters/idReservation' }
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/Reservation' } } }
        },
        responses: {
          200: { description: 'Réservation modifiée' },
          400: { description: 'Données invalides' },
          404: { description: 'Réservation introuvable' }
        }
      },
      delete: {
        tags: ['Réservations'],
        summary: 'Supprimer une réservation',
        parameters: [
          { $ref: '#/components/parameters/catwayId' },
          { $ref: '#/components/parameters/idReservation' }
        ],
        responses: {
          200: { description: 'Réservation supprimée' },
          404: { description: 'Réservation introuvable' }
        }
      }
    },

    // ===== UTILISATEURS =====
    '/users': {
      get: {
        tags: ['Utilisateurs'],
        summary: 'Lister tous les utilisateurs (sans les mots de passe)',
        responses: { 200: { description: 'Liste des utilisateurs' } }
      },
      post: {
        tags: ['Utilisateurs'],
        summary: 'Créer un utilisateur',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } }
        },
        responses: {
          201: { description: 'Utilisateur créé' },
          400: { description: 'Données invalides' },
          409: { description: 'Cet email est déjà utilisé' }
        }
      }
    },
    '/users/{email}': {
      get: {
        tags: ['Utilisateurs'],
        summary: "Voir les détails d'un utilisateur",
        parameters: [{ $ref: '#/components/parameters/email' }],
        responses: {
          200: { description: "Détails de l'utilisateur" },
          404: { description: 'Utilisateur introuvable' }
        }
      },
      put: {
        tags: ['Utilisateurs'],
        summary: 'Modifier un utilisateur',
        parameters: [{ $ref: '#/components/parameters/email' }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } }
        },
        responses: {
          200: { description: 'Utilisateur modifié' },
          400: { description: 'Données invalides' },
          404: { description: 'Utilisateur introuvable' }
        }
      },
      delete: {
        tags: ['Utilisateurs'],
        summary: 'Supprimer un utilisateur (pas son propre compte)',
        parameters: [{ $ref: '#/components/parameters/email' }],
        responses: {
          200: { description: 'Utilisateur supprimé' },
          403: { description: 'Impossible de supprimer son propre compte' },
          404: { description: 'Utilisateur introuvable' }
        }
      }
    }
  }
};

// Toutes les routes protégées peuvent répondre 401 si l'utilisateur n'est pas connecté
Object.values(documentation.paths).forEach(function (operations) {
  Object.values(operations).forEach(function (operation) {
    if (!operation.security) {
      operation.responses[401] = { $ref: '#/components/responses/NonAuthentifie' };
    }
  });
});

module.exports = documentation;
