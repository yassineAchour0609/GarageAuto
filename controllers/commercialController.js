const voitureCtrl = require('./voitureController');

exports.getDashboard = async (req, res) => {
  try {
    const voitures = await voitureCtrl.getAllForDashboard();
    const mesVoitures = voitures.filter(v => v.proposePar._id.toString() === req.user.id);
    const totalVoitures = mesVoitures.length;

    res.render('commercial/dashboard', {
      user: req.user,
      voitures: mesVoitures,
      totalVoitures
    });
  } catch (err) {
    console.error('Erreur dashboard commercial:', err);
    res.status(500).send('Erreur serveur');
  }
};

exports.getMesVoitures = async (req, res) => {
  try {
    const voitures = await voitureCtrl.getAllForDashboard();
    const mesVoitures = voitures.filter(v => v.proposePar._id.toString() === req.user.id);
    res.json(mesVoitures);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};