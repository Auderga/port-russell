# Port de plaisance Russell – API de gestion

Application web de gestion des catways et des réservations pour la capitainerie du port de plaisance Russell.

## Liens
- Application en ligne : https://port-russell-tl86.onrender.com
- Documentation de l'API : https://port-russell-tl86.onrender.com/api-docs
- Dépôt GitHub : https://github.com/Auderga/port-russell

## Compte de test
Les identifiants du compte de test sont transmis séparément avec le rendu du devoir.

Remarque : l'application est hébergée sur l'offre gratuite de Render. Le premier chargement peut prendre jusqu'à une minute.

## Technologies utilisées
- Node.js et Express
- MongoDB (hébergé sur MongoDB Atlas) avec Mongoose
- EJS pour les pages
- JSON Web Token (cookie) et bcryptjs pour l'authentification
- Swagger pour la documentation de l'API
- Render pour l'hébergement

## Fonctionnalités
- Page d'accueil avec présentation, formulaire de connexion et lien vers la documentation
- Tableau de bord : utilisateur connecté, date du jour, réservations en cours
- Gestion complète (création, liste, détails, modification, suppression) des catways, des réservations et des utilisateurs
- API REST protégée par authentification

## Routes de l'API
| Méthode | Route | Action |
|---|---|---|
| POST | /login | Connexion |
| GET | /logout | Déconnexion |
| GET | /catways | Lister les catways |
| GET | /catways/:id | Détails d'un catway |
| POST | /catways | Créer un catway |
| PUT | /catways/:id | Modifier l'état d'un catway |
| DELETE | /catways/:id | Supprimer un catway |
| GET | /catways/:id/reservations | Lister les réservations d'un catway |
| GET | /catways/:id/reservations/:idReservation | Détails d'une réservation |
| POST | /catways/:id/reservations | Créer une réservation |
| PUT | /catways/:id/reservations/:idReservation | Modifier une réservation |
| DELETE | /catways/:id/reservations/:idReservation | Supprimer une réservation |
| GET | /users | Lister les utilisateurs |
| GET | /users/:email | Détails d'un utilisateur |
| POST | /users | Créer un utilisateur |
| PUT | /users/:email | Modifier un utilisateur |
| DELETE | /users/:email | Supprimer un utilisateur |

## Installation en local
1. Cloner le dépôt puis lancer `npm install`
2. Créer un fichier `.env` à la racine (modèle dans `.env.example`) avec : `MONGO_URI`, `JWT_SECRET`, `PORT`, et pour le compte administrateur `ADMIN_USERNAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`
3. Lancer `npm run create-admin` pour créer le compte administrateur
4. Lancer `npm start` puis ouvrir http://localhost:3000
