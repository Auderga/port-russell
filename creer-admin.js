require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function creerAdmin() {
  await mongoose.connect(process.env.MONGO_URI);

  const motDePasseCrypte = await bcrypt.hash('Capitainerie2026', 10);

  await User.create({
    username: 'admin',
    email: 'admin@port-russell.fr',
    password: motDePasseCrypte
  });

  console.log('Compte admin créé !');
  await mongoose.disconnect();
}

creerAdmin().catch(function (erreur) {
  console.log('Erreur : ' + erreur.message);
});