const mongoose = require('mongoose');

const voitureSchema = new mongoose.Schema({
  marque: { type: String, required: true },
  modele: { type: String, required: true },

  prix_achat: { type: Number, default: 0 },
  prix_vente: { type: Number, default: 0 },

  totalMaintenance: { type: Number, default: 0 },

  statut_validation_mecanicien: { 
    type: String, 
    enum: ['en_attente', 'validee', 'refusee'], 
    default: 'en_attente' 
  },
  achetee_par_manager: { type: Boolean, default: false },

  etat: { 
    type: String, 
    enum: ['proposee', 'validee', 'achetee', 'en_maintenance', 'a_vendre', 'vendue', 'refusee'],
    default: 'proposee'
  },

  acheteur_id: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Acheteur' 
  },

  description: { type: String },
  imageUrl: { type: String },

  proposePar: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Voiture', voitureSchema);
