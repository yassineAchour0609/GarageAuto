const Voiture = require('../models/voiture');
const workflowService = require('./workflowService');

exports.proposerVoiture = async (data, userId, file) => {
  const imageUrl = file ? `/uploads/${file.filename}` : null;

  const voiture = new Voiture({
    ...data,
    imageUrl,
    proposePar: userId,
    etat: 'proposee',
  });

  await voiture.save();
  return voiture;
};

exports.getAllVoitures = async () => {
  return Voiture.find().populate('proposePar', 'nom prenom email');
};

exports.getVoitureById = async (id) => {
  const voiture = await Voiture.findById(id)
    .populate('proposePar', 'nom prenom email');

  if (!voiture) throw new Error('Voiture introuvable');
  return voiture;
};

exports.validerVoiture = async (id, validation) => {
  const event = validation === 'validee' ? 'VALIDER_MECANICIEN' : 'REFUSER_MECANICIEN';
  return await workflowService.transitionVoiture(id, event);
};

exports.acheterVoiture = async (id, prix_achat) => {
  const voiture = await Voiture.findById(id);
  if (!voiture) {
    throw new Error('Voiture introuvable');
  }
  voiture.prix_achat = prix_achat;
  await voiture.save();
  return await workflowService.transitionVoiture(id, 'ACHETER_MANAGER');
};

exports.ajouterMaintenance = async (id, cout) => {
  const voiture = await Voiture.findById(id);
  
  if (!voiture) {
    throw new Error('Voiture introuvable');
  }
  await workflowService.transitionVoiture(id, 'COMMENCER_MAINTENANCE');
  voiture.cout_maintenance = cout;
  await voiture.save();
  return await workflowService.transitionVoiture(id, 'FINIR_MAINTENANCE');
};

exports.mettreEnVente = async (id) => {
  const voiture = await Voiture.findById(id);
  
  if (!voiture) {
    throw new Error('Voiture introuvable');
  }
  voiture.prix_vente = (voiture.prix_achat || 0) + (voiture.cout_maintenance || 0);
  await voiture.save();
  return await workflowService.transitionVoiture(id, 'METTRE_EN_VENTE');
};

exports.vendreVoiture = async (id) => {
  return await workflowService.transitionVoiture(id, 'VENDRE_CLIENT');
};

exports.deleteVoiture = async (id) => {
  return Voiture.findByIdAndDelete(id);
};

exports.getTotalVoitures = async () => {
  const totalVoitures = await Voiture.countDocuments();
  return { totalVoitures };
};
