const maintenanceService = require('../services/maintenanceService');

exports.create = async (req, res) => {
  try {
    const mecanicien_id = req.user.id;
    const { maintenance, voiture } = await maintenanceService.createMaintenance(req.body, mecanicien_id);

    res.status(201).json({
      message: 'Maintenance créée + prix recalculé',
      maintenance,
      voiture,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    const maintenances = await maintenanceService.getAllMaintenances();
    res.json(maintenances);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const m = await maintenanceService.getMaintenanceById(req.params.id);
    res.json(m);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};
exports.createFromVoiture = async (req, res) => {
  try {
    const mecanicien_id = req.user.id;
    const voiture_id = req.params.id;

    // fusion des données du body + voiture_id
    const data = { ...req.body, voiture_id };

    const { maintenance, voiture } = await maintenanceService.createMaintenance(data, mecanicien_id);

    res.status(201).json({
      message: "Maintenance ajoutée depuis /voitures/:id/maintenance",
      maintenance,
      voiture
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
