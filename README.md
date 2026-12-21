# ⚓ Port de plaisance Russell – API de gestion des catways

Application web et API REST privée de la capitainerie du port de plaisance Russell.
Elle permet de gérer les **catways** (petits appontements où les bateaux s'amarrent),
les **réservations** des plaisanciers et les **comptes utilisateurs** de la capitainerie.

## 🔗 Liens

| | |
|---|---|
| Application en ligne | https://port-russell-tl86.onrender.com |
| Documentation de l'API (Swagger) | https://port-russell-tl86.onrender.com/api-docs |
| Documentation du code (JSDoc) | https://port-russell-tl86.onrender.com/jsdoc/index.html |
| Dépôt GitHub | https://github.com/Auderga/port-russell |

> L'application est hébergée sur l'offre gratuite de Render : après une période d'inactivité,
> le premier chargement peut prendre jusqu'à une minute.
>
> **Compte de test** : les identifiants sont transmis séparément avec le rendu du devoir
> (ils ne sont volontairement pas publiés dans ce dépôt).

---

## ✨ Fonctionnalités

- **Page d'accueil** : présentation de l'application, formulaire de connexion, liens vers la documentation.
- **Tableau de bord** (après connexion) : menu, nom et email de l'utilisateur connecté, date du jour, tableau des réservations en cours.
- **Gestion des catways** : création, liste, détails, modification de l'état, suppression.
  Le numéro et le type d'un catway ne sont pas modifiables ; un catway ayant des réservations en cours ou à venir ne peut pas être supprimé.
- **Gestion des réservations** : création, liste, détails, modification, suppression.
  Les dates sont contrôlées (fin après début) et un catway ne peut pas être réservé deux fois sur la même période.
- **Gestion des utilisateurs** : création, liste, détails, modification, suppression
  (email unique, mot de passe de 8 caractères minimum chiffré avec bcrypt ; on ne peut pas supprimer son propre compte).
- **API REST privée** : toutes les routes (sauf la connexion) exigent d'être authentifié ; sinon l'API répond **401**.
- Les pages du tableau de bord chargent leurs données par **appels asynchrones à l'API** (`fetch`).

## 🛠️ Technologies utilisées

| Rôle | Outil |
|---|---|
| Serveur | Node.js, Express 5 |
| Base de données | MongoDB (MongoDB Atlas) avec Mongoose |
| Pages | EJS (moteur de templates), HTML, CSS, JavaScript (fetch) |
| Authentification | JSON Web Token (cookie HttpOnly ou en-tête `Authorization: Bearer`), bcryptjs |
| Documentation | Swagger UI (API), JSDoc (code) |
| Hébergement | Render |

## 🗂️ Architecture

Le code respecte le principe de **séparation des préoccupations** :
**routes → controllers → services → models**.

```
port-russell/
├── app.js                  # Configuration d'Express et démarrage du serveur
├── config/db.js            # Connexion à MongoDB
├── routes/                 # Associent une URL et un verbe HTTP à un controller
├── controllers/            # Reçoivent la requête et renvoient la réponse (codes HTTP)
├── services/               # Logique métier (règles, vérifications)
├── models/                 # Schémas Mongoose (accès aux données + validations)
├── middleware/             # Authentification (401 / redirection) et gestion des erreurs
├── utils/HttpError.js      # Erreur portant un code HTTP
├── views/                  # Pages EJS
├── public/                 # CSS et JavaScript du navigateur (appels à l'API)
├── scripts/create-admin.js # Création du compte administrateur
├── docs/swagger.js         # Documentation OpenAPI de l'API
├── docs/jsdoc/             # Documentation du code générée par JSDoc
└── .env.example            # Modèle des variables d'environnement
```

## ✅ Prérequis

- [Node.js](https://nodejs.org/) version 20 ou plus (avec npm)
- [Git](https://git-scm.com/)
- Une base **MongoDB** : un cluster gratuit [MongoDB Atlas](https://www.mongodb.com/atlas) ou MongoDB installé en local
- (Facultatif) [MongoDB Compass](https://www.mongodb.com/products/compass) pour importer les données

## 📦 Installation

```bash
git clone https://github.com/Auderga/port-russell.git
cd port-russell
npm install
```

## ⚙️ Configuration

1. Copiez le modèle de configuration :
   ```bash
   cp .env.example .env
   ```
2. Ouvrez `.env` et renseignez les valeurs :

| Variable | Rôle | Exemple |
|---|---|---|
| `MONGO_URI` | Adresse de connexion MongoDB (base `russell`) | `mongodb+srv://utilisateur:motdepasse@cluster.mongodb.net/russell` |
| `JWT_SECRET` | Clé secrète qui signe les jetons de connexion | une longue chaîne aléatoire |
| `PORT` | Port du serveur en local | `3000` |
| `ADMIN_USERNAME` | Nom du compte administrateur (script) | `admin` |
| `ADMIN_EMAIL` | Email du compte administrateur (script) | `admin@exemple.fr` |
| `ADMIN_PASSWORD` | Mot de passe du compte administrateur (script) | 8 caractères min., lettres et chiffres |

> Le fichier `.env` contient des secrets : il est listé dans `.gitignore` et n'est jamais envoyé sur GitHub.

### Importer les données de départ

Les fichiers `catways.json` et `reservations.json` fournis avec le sujet s'importent dans la base `russell`,
avec MongoDB Compass (*Add Data → Import JSON*) ou en ligne de commande :

```bash
mongoimport --uri "VOTRE_MONGO_URI" --jsonArray --collection catways --file catways.json
mongoimport --uri "VOTRE_MONGO_URI" --jsonArray --collection reservations --file reservations.json
```

### Créer le compte administrateur

```bash
npm run create-admin
```

Le script lit `ADMIN_USERNAME`, `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env`.
Il crée le compte, ou met à jour son mot de passe s'il existe déjà.

## ▶️ Lancement

```bash
npm start        # lance le serveur
npm run dev      # lance le serveur et le redémarre à chaque modification
```

Ouvrez ensuite http://localhost:3000 et connectez-vous avec le compte administrateur.

## 🔐 Authentification

- **Depuis le site** : le formulaire de la page d'accueil envoie `POST /login`.
  Le jeton est rangé dans un cookie HttpOnly, puis l'utilisateur arrive sur le tableau de bord.
- **Depuis un outil d'API** (Postman, Swagger…) : envoyez `POST /login` avec un corps JSON
  `{ "email": "...", "password": "..." }`. La réponse contient un `token`
  à transmettre dans l'en-tête `Authorization: Bearer <token>`.
- Sans jeton valide, l'API répond **401** ; les pages du tableau de bord redirigent vers l'accueil.

## 📚 Routes de l'API

| Méthode | Route | Action | Succès |
|---|---|---|---|
| POST | `/login` | Connexion | 200 / 302 |
| GET | `/logout` | Déconnexion | 200 / 302 |
| GET | `/catways` | Lister les catways | 200 |
| GET | `/catways/:id` | Détails d'un catway (`id` = numéro) | 200 |
| POST | `/catways` | Créer un catway | 201 |
| PUT | `/catways/:id` | Modifier l'état d'un catway | 200 |
| DELETE | `/catways/:id` | Supprimer un catway | 200 |
| GET | `/catways/:id/reservations` | Lister les réservations d'un catway | 200 |
| GET | `/catways/:id/reservations/:idReservation` | Détails d'une réservation | 200 |
| POST | `/catways/:id/reservations` | Créer une réservation | 201 |
| PUT | `/catways/:id/reservations/:idReservation` | Modifier une réservation | 200 |
| DELETE | `/catways/:id/reservations/:idReservation` | Supprimer une réservation | 200 |
| GET | `/reservations` | Lister toutes les réservations (`?enCours=true` : en cours) | 200 |
| GET | `/users` | Lister les utilisateurs | 200 |
| GET | `/users/:email` | Détails d'un utilisateur | 200 |
| POST | `/users` | Créer un utilisateur | 201 |
| PUT | `/users/:email` | Modifier un utilisateur | 200 |
| DELETE | `/users/:email` | Supprimer un utilisateur | 200 |

**Codes d'erreur** : `400` données invalides · `401` non authentifié · `403` action interdite
(supprimer son propre compte) · `404` ressource introuvable · `409` conflit (doublon, catway déjà réservé,
catway avec réservations) · `500` erreur serveur.

Le détail de chaque route (paramètres, corps, réponses) est dans la
[documentation Swagger](https://port-russell-tl86.onrender.com/api-docs).

## 📖 Documentation du code

Le code est commenté au format **JSDoc**. Pour régénérer la documentation dans `docs/jsdoc/` :

```bash
npm run doc
```

Elle est aussi consultable en ligne : https://port-russell-tl86.onrender.com/jsdoc/index.html

## 🚀 Déploiement (Render)

1. Créer un **Web Service** relié au dépôt GitHub (branche `main`).
2. Build command : `npm install` — Start command : `npm start`.
3. Ajouter les variables d'environnement `MONGO_URI` et `JWT_SECRET`.
4. Dans MongoDB Atlas, autoriser les connexions entrantes (Network Access).

Chaque fusion sur `main` redéploie automatiquement l'application.

## 👤 Auteure

Aude-Emmanuelle Riga – Centre Européen de Formation, formation Développeur web.
