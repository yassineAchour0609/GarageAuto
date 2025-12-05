const Acheteur = require('../models/acheteur');
const Voiture = require('../models/voiture');
const bcrypt = require('bcryptjs');

/**
 * Créer un nouvel acheteur avec mot de passe hashé
 */
exports.createAcheteur = async (data) => {
  try {
    // Hasher le mot de passe
    if (data.mdp) {
      const salt = await bcrypt.genSalt(10);
      data.mdp = await bcrypt.hash(data.mdp, salt);
    }

    const acheteur = new Acheteur(data);
    await acheteur.save();
    return acheteur;
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Récupérer un acheteur par email
 */
exports.getAcheteurByEmail = async (email) => {
  try {
    return await Acheteur.findOne({ email });
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Récupérer tous les acheteurs
 */
exports.getAllAcheteurs = async () => {
  try {
    return await Acheteur.find()
      .populate('achats.voiture_id', 'marque modele prix_vente')
      .sort({ createdAt: -1 });
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Récupérer un acheteur par ID
 */
exports.getAcheteurById = async (id) => {
  try {
    const acheteur = await Acheteur.findById(id)
      .populate('achats.voiture_id', 'marque modele prix_vente imageUrl');
    
    if (!acheteur) {
      throw new Error('Acheteur introuvable');
    }
    return acheteur;
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Mettre à jour un acheteur
 */
exports.updateAcheteur = async (id, data) => {
  try {
    // Ne pas hasher à nouveau si le mot de passe n'est pas modifié
    const acheteur = await Acheteur.findByIdAndUpdate(
      id, 
      data, 
      { new: true, runValidators: true }
    );
    
    if (!acheteur) {
      throw new Error('Acheteur introuvable');
    }
    return acheteur;
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Supprimer un acheteur
 */
exports.deleteAcheteur = async (id) => {
  try {
    const acheteur = await Acheteur.findByIdAndDelete(id);
    
    if (!acheteur) {
      throw new Error('Acheteur introuvable');
    }
    return acheteur;
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Enregistrer un achat de voiture
 */
exports.acheterVoiture = async (acheteurId, voitureId) => {
  try {
    const acheteur = await Acheteur.findById(acheteurId);
    const voiture = await Voiture.findById(voitureId);

    if (!acheteur) {
      throw new Error('Acheteur introuvable');
    }

    if (!voiture) {
      throw new Error('Voiture introuvable');
    }

    if (voiture.etat !== 'a_vendre') {
      throw new Error('Cette voiture n\'est pas disponible à la vente');
    }

    // Ajouter l'achat à l'historique
    acheteur.achats.push({
      voiture_id: voiture._id,
      prix_achat: voiture.prix_vente,
      date_achat: new Date()
    });

    // Mettre à jour le total dépensé
    acheteur.totalDepense += voiture.prix_vente;

    // Changer l'état de la voiture
    voiture.etat = 'vendue';
    voiture.acheteur_id = acheteur._id;

    await voiture.save();
    await acheteur.save();

    return { acheteur, voiture };
  } catch (err) {
    throw new Error(err.message);
  }
};

/**
 * Obtenir les statistiques d'un acheteur
 */
exports.getAcheteurStats = async (id) => {
  try {
    const acheteur = await Acheteur.findById(id)
      .populate('achats.voiture_id');

    if (!acheteur) {
      throw new Error('Acheteur introuvable');
    }

    return {
      nom_complet: `${acheteur.nom} ${acheteur.prenom}`,
      nombre_achats: acheteur.achats.length,
      total_depense: acheteur.totalDepense,
      dernier_achat: acheteur.achats.length > 0 
        ? acheteur.achats[acheteur.achats.length - 1].date_achat 
        : null
    };
  } catch (err) {
    throw new Error(err.message);
  }
};