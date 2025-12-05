const Maintenance = require('../models/maintenance');
const Voiture = require('../models/voiture');

exports.createMaintenance = async (data, mecanicien_id) => {
  const m = new Maintenance({
    ...data,
    mecanicien_id,
  });

  m.calculerTotal();
  await m.save();

  const voiture = await Voiture.findById(m.voiture_id);
  if (voiture) {
    const maintenances = await Maintenance.find({ voiture_id: voiture._id });

    const total = maintenances.reduce((s, x) => s + (x.totalCout || 0), 0);

    voiture.totalMaintenance = total;

    // prix_vente final = prix_vente_base + totalMaintenance
    voiture.prix_vente = (voiture.prix_vente || 0) + total;

    voiture.etat = 'en_maintenance';
    await voiture.save();
  }

  return { maintenance: m, voiture };
};

exports.getAllMaintenances = async () => {
  return await Maintenance.find()
    .populate('voiture_id', 'marque modele prix_achat prix_vente totalMaintenance')
    .populate('mecanicien_id', 'nom prenom email');
};

exports.getMaintenanceById = async (id) => {
  const m = await Maintenance.findById(id)
    .populate('voiture_id', 'marque modele prix_achat prix_vente totalMaintenance')
    .populate('mecanicien_id', 'nom prenom email');
  if (!m) throw new Error('Maintenance non trouvée');
  return m;
};
