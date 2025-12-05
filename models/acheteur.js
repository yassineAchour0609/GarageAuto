const mongoose = require('mongoose');

const acheteurSchema = new mongoose.Schema({
  nom: { 
    type: String, 
    required: true 
  },
  prenom: { 
    type: String, 
    required: true 
  },
  email: { 
    type: String, 
    required: true, 
    unique: true 
  },
  mdp: { type: String, required: true },
  telephone: { 
    type: String, 
    required: true 
  },
  adresse: { 
    type: String 
  },
  // Historique des achats
  achats: [{
    voiture_id: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'Voiture' 
    },
    prix_achat: { 
      type: Number 
    },
    date_achat: { 
      type: Date, 
      default: Date.now 
    }
  }],
  // Total dépensé
  totalDepense: { 
    type: Number, 
    default: 0 
  },
  createdAt: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Acheteur', acheteurSchema);
