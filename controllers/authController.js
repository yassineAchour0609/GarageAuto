const authService = require('../services/authService');

exports.showLogin = (req, res) => {
  res.render('auth/login', { error: null, success: null });
};

exports.login = async (req, res) => {
  try {
    const { email, mdp } = req.body;

    if (!email || !mdp) {
      return res.render('auth/login', { error: 'Email et mot de passe requis', success: null });
    }

    const result = await authService.loginUser(email, mdp);

    if (!result) {
      return res.render('auth/login', { error: 'Email ou mot de passe invalide', success: null });
    }

    res.cookie('token', result.token, { httpOnly: true });

    switch (result.user.role) {
      case 'mecanicien': return res.redirect('/mecanicien/dashboard');
      case 'admin': return res.redirect('/admin/dashboard');
      case 'manager': return res.redirect('/manager/dashboard');
      case 'commercial': return res.redirect('/commercial/dashboard');
      default: return res.redirect('/');
    }
  } catch (err) {
    res.render('auth/login', { error: 'Une erreur est survenue', success: null });
  }
};

exports.register = async (req, res) => {
  try {
    const { nom, prenom, email, mdp, role } = req.body;
    if (!nom || !prenom || !email || !mdp || !role) {
        return res.status(400).json({ error: 'Tous les champs sont requis' });
    }

    const user = await authService.registerUser(req.body);
    res.status(201).json({ message: 'Utilisateur créé avec succès', user });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
};
