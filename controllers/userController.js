const userService = require('../services/userService');
const voitureCtrl = require('../controllers/voitureController');

exports.getAll = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const user = await userService.getUserById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    return res.json(user);
  } catch (err) {
    return res.status(400).json({ message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    const user = await userService.deleteUser(req.params.id);

    if (!user) {
      return res.status(404).json({ message: 'Utilisateur introuvable' });
    }

    return res.json({ message: 'Utilisateur supprimé' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getTotalUsers = async (req, res) => {
  try {
    const total = await userService.getTotalUsers();
    return res.json(total);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

exports.getDashboardAdmin = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    const totalUsers = await userService.getTotalUsers();
    const voitures = await voitureCtrl.getAllForDashboard();
    const totalVoitures = await voitureCtrl.getTotalVoituresForDashboard();

    res.render('admin/dashboard', { 
      users, 
      totalUsers, 
      voitures, 
      totalVoitures: totalVoitures.totalVoitures, 
      user: req.user 
    });
  } catch (err) {
    console.error('Erreur dashboard admin:', err);
    res.status(500).send('Erreur serveur');
  }
}