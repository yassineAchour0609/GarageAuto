const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/user');

exports.registerUser = async ({ nom, prenom, email, mdp, role }) => {
  const salt = await bcrypt.genSalt(10);
  const hashed = await bcrypt.hash(mdp, salt);

  const user = new User({ nom, prenom, email, mdp: hashed, role });
  return await user.save();
};

exports.loginUser = async (email, mdp) => {
  const user = await User.findOne({ email });
  if (!user) return null;

  const match = await bcrypt.compare(mdp, user.mdp);
  if (!match) return null;

  const token = jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return {
    token,
    user: {
      id: user._id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role
    }
  };
};
