const voitureService = require('../services/voitureService');

exports.proposer = async (req, res) => {
  try {
    if (req.user.role !== 'commercial') {
      return res
        .status(403)
        .json({ message: 'Seul un commercial peut proposer une voiture' });
    }

    const voiture = await voitureService.proposerVoiture(
      req.body,
      req.user.id,
      req.file
    );
    
    res.status(201).json(voiture);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const voitures = await voitureService.getAllVoitures();
    res.json(voitures);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const voiture = await voitureService.getVoitureById(req.params.id);
    res.json(voiture);
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

exports.valider = async (req, res) => {
  try {
    const { validation } = req.body;

    if (req.user.role !== 'mecanicien') {
      return res
        .status(403)
        .json({ message: 'Accès réservé au mécanicien' });
    }

    if (!['validee', 'refusee'].includes(validation)) {
      return res.status(400).json({ message: 'Validation invalide' });
    }
    const updated = await voitureService.validerVoiture(
      req.params.id,
      validation
    );

    res.json({ message: 'Validation effectuée', voiture: updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.acheter = async (req, res) => {
  try {
    const { prix_achat } = req.body;

    if (req.user.role !== 'manager') {
      return res
        .status(403)
        .json({ message: 'Accès réservé au manager' });
    }

    if (!prix_achat || prix_achat <= 0) {
      return res.status(400).json({ message: 'Prix d\'achat invalide' });
    }

    const updated = await voitureService.acheterVoiture(
      req.params.id,
      prix_achat
    );

    res.json({
      message: 'Voiture achetée avec succès',
      voiture: updated,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.maintenance = async (req, res) => {
  try {
    const { cout_maintenance } = req.body;

    if (req.user.role !== 'mecanicien') {
      return res
        .status(403)
        .json({ message: 'Accès réservé au mécanicien' });
    }

    if (!cout_maintenance || cout_maintenance < 0) {
      return res.status(400).json({ message: 'Coût de maintenance invalide' });
    }

    const updated = await voitureService.ajouterMaintenance(
      req.params.id,
      cout_maintenance
    );

    res.json({ message: 'Maintenance ajoutée', voiture: updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.mettreEnVente = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'Accès réservé à l\'admin' });
    }

    console.log('🛒 Tentative mise en vente pour voiture:', req.params.id);
    const updated = await voitureService.mettreEnVente(req.params.id);

    res.json({ message: 'Voiture mise en vente', voiture: updated });
  } catch (err) {
    console.error('❌ Erreur mise en vente:', err.message);
    res.status(400).json({ message: err.message });
  }
};

exports.vendre = async (req, res) => {
  try {
    const updated = await voitureService.vendreVoiture(req.params.id);
    res.json({ message: 'Voiture vendue avec succès', voiture: updated });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res
        .status(403)
        .json({ message: 'Accès réservé à l\'admin' });
    }

    await voitureService.deleteVoiture(req.params.id);
    res.json({ message: 'Voiture supprimée' });
  } catch (err) {
    res.status(404).json({ message: err.message });
  }
};

exports.getTotalVoitures = async (req, res) => {
  try {
    const result = await voitureService.getTotalVoitures();
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getAllForDashboard = async () => {
  return voitureService.getAllVoitures();
};

exports.getTotalVoituresForDashboard = async () => {
  const result = await voitureService.getTotalVoitures();
  return result.totalVoitures;
};
