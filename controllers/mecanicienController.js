const voitureCtrl = require('./voitureController');
const maintenanceService = require('../services/maintenanceService');

exports.getDashboard = async (req, res) => {
  try {
    const voitures = await voitureCtrl.getAllForDashboard();
    const totalVoitures = await voitureCtrl.getTotalVoituresForDashboard();
    const maintenances = await maintenanceService.getAllMaintenances();
    res.render('mecanicien/dashboard', {
      voitures,
      totalVoitures,
      maintenances,
      user: req.user
    });
  } catch (err) {
    console.error("Erreur dashboard mécanicien:", err);
    res.status(500).render('error', { error: err.message });
  }
};
