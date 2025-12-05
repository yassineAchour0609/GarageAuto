const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  nom: { type: String, required: true },
  prenom: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  mdp: { type: String, required: true },
  role: { type: String, enum: ['admin','commercial','mecanicien','manager','acheteur'], default: 'commercial' }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);