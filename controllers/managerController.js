const voitureCtrl = require('./voitureController');

exports.getDashboard = async (req, res) => {
  try {
    const voitures = await voitureCtrl.getAllForDashboard();
    const voituresDisponibles = voitures.filter(v => 
      v.statut_validation_mecanicien === 'validee' && 
      !v.achetee_par_manager
    );

    res.render('manager/dashboard', {
      voitures: voituresDisponibles,
      totalVoitures: voituresDisponibles.length,
      user: req.user
    });
  } catch (err) {
    console.error('Erreur dashboard manager:', err);
    res.status(500).send('Erreur serveur');
  }
};
