// Documentation de l'API du port de plaisance Russell (format OpenAPI / Swagger)
const documentation = {
  openapi: '3.0.0',
  info: {
    title: 'API du Port de plaisance Russell',
    version: '1.0.0',
    description: "API privée de la capitainerie pour gérer les catways, les réservations et les utilisateurs. Toutes les routes (sauf /login) nécessitent d'être connecté."
  },

  components: {
    // Authentification : le badge (token) est rangé dans un cookie
    securitySchemes: {
      cookieAuth: { type: 'apiKey', in: 'cookie', name: 'token' }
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
        schema: { type: 'string', example: 'admin@port-russell.fr' }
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
          email: { type: 'string', example: 'admin@port-russell.fr' },
          password: { type: 'string', example: 'Capitainerie2026', description: '8 caractères minimum' }
        }
      }
    }
  },

  // Par défaut, toutes les routes demandent d'être connecté
  security: [{ cookieAuth: [] }],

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
            'application/x-www-form-urlencoded': {
              schema: {
                type: 'object',
                properties: {
                  email: { type: 'string', example: 'admin@port-russell.fr' },
                  password: { type: 'string', example: 'Capitainerie2026' }
                }
              }
            }
          }
        },
        responses: {
          302: { description: 'Connexion réussie : redirection vers le tableau de bord' },
          200: { description: "Email ou mot de passe incorrect : la page d'accueil est réaffichée avec un message" }
        }
      }
    },
    '/logout': {
      get: {
        tags: ['Connexion'],
        summary: 'Se déconnecter',
        responses: { 302: { description: "Déconnexion : redirection vers la page d'accueil" } }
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
          400: { description: 'Données invalides ou numéro déjà utilisé' }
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
        summary: 'Supprimer un catway',
        parameters: [{ $ref: '#/components/parameters/catwayId' }],
        responses: {
          200: { description: 'Catway supprimé' },
          404: { description: 'Catway introuvable' }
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
          404: { description: 'Catway introuvable' }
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
          400: { description: 'Données invalides ou email déjà utilisé' }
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
        summary: 'Supprimer un utilisateur',
        parameters: [{ $ref: '#/components/parameters/email' }],
        responses: {
          200: { description: 'Utilisateur supprimé' },
          404: { description: 'Utilisateur introuvable' }
        }
      }
    }
  }
};

module.exports = documentation;
