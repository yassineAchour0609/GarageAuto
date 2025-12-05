const acheteurService = require('../services/acheteurService');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

/**
 * INSCRIPTION - Créer un nouvel acheteur
 */
exports.register = async (req, res) => {
  try {
    const { nom, prenom, email, mdp, telephone } = req.body;

    // Validation
    if (!nom || !prenom || !email || !mdp || !telephone) {
      return res.status(400).json({
        error: 'Tous les champs sont requis'
      });
    }

    // Vérifier si l'email existe déjà
    const acheteur = await acheteurService.getAcheteurByEmail(email);
    if (acheteur) {
      return res.status(400).json({
        error: 'Cet email est déjà utilisé'
      });
    }

    // Créer l'acheteur
    const newAcheteur = await acheteurService.createAcheteur({
      nom,
      prenom,
      email,
      mdp,
      telephone,
      role: 'acheteur'
    });

    res.status(201).json({
      message: 'Inscription réussie',
      acheteur: {
        id: newAcheteur._id,
        nom: newAcheteur.nom,
        prenom: newAcheteur.prenom,
        email: newAcheteur.email,
        telephone: newAcheteur.telephone
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * CONNEXION - Authentifier un acheteur
 */
exports.login = async (req, res) => {
  try {
    const { email, mdp } = req.body;

    // Validation
    if (!email || !mdp) {
      return res.status(400).json({
        error: 'Email et mot de passe requis'
      });
    }

    // Récupérer l'acheteur
    const acheteur = await acheteurService.getAcheteurByEmail(email);
    if (!acheteur) {
      return res.status(400).json({
        error: 'Email ou mot de passe invalide'
      });
    }

    // Vérifier le mot de passe
    const isValid = await bcrypt.compare(mdp, acheteur.mdp);
    if (!isValid) {
      return res.status(400).json({
        error: 'Email ou mot de passe invalide'
      });
    }

    // Générer le JWT
    const token = jwt.sign(
      { id: acheteur._id, role: 'acheteur' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Connexion réussie',
      token,
      user: {
        id: acheteur._id,
        nom: acheteur.nom,
        prenom: acheteur.prenom,
        email: acheteur.email,
        telephone: acheteur.telephone,
        role: acheteur.role
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Créer un acheteur
 */
exports.create = async (req, res) => {
  try {
    const acheteur = await acheteurService.createAcheteur(req.body);
    res.status(201).json({
      message: 'Acheteur créé avec succès',
      acheteur
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Récupérer tous les acheteurs
 */
exports.getAll = async (req, res) => {
  try {
    const acheteurs = await acheteurService.getAllAcheteurs();
    res.json(acheteurs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

/**
 * Récupérer un acheteur par ID
 */
exports.getOne = async (req, res) => {
  try {
    const acheteur = await acheteurService.getAcheteurById(req.params.id);
    res.json(acheteur);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

/**
 * Mettre à jour un acheteur
 */
exports.update = async (req, res) => {
  try {
    const acheteur = await acheteurService.updateAcheteur(req.params.id, req.body);
    res.json({
      message: 'Acheteur mis à jour avec succès',
      acheteur
    });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

/**
 * Supprimer un acheteur
 */
exports.delete = async (req, res) => {
  try {
    await acheteurService.deleteAcheteur(req.params.id);
    res.json({ message: 'Acheteur supprimé avec succès' });
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

/**
 * Acheter une voiture
 */
exports.acheterVoiture = async (req, res) => {
  try {
    const { voiture_id } = req.body;
    const acheteurId = req.params.id;

    const { acheteur, voiture } = await acheteurService.acheterVoiture(
      acheteurId, 
      voiture_id
    );

    res.json({
      message: 'Achat effectué avec succès',
      acheteur,
      voiture
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/**
 * Obtenir les statistiques d'un acheteur
 */
exports.getStats = async (req, res) => {
  try {
    const stats = await acheteurService.getAcheteurStats(req.params.id);
    res.json(stats);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};