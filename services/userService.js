// services/userService.js
const User = require('../models/user');
const bcrypt = require('bcryptjs');

exports.getAllUsers = async () => {
  return User.find().select('-mdp');
};

exports.getUserById = async (id) => {
  return User.findById(id).select('-mdp');
};

exports.updateUser = async (id, data) => {
  const updateData = { ...data };
  if (updateData.mdp) {
    const salt = await bcrypt.genSalt(10);
    updateData.mdp = await bcrypt.hash(updateData.mdp, salt);
  }
  return User.findByIdAndUpdate(id, updateData, { new: true }).select('-mdp');
};

exports.deleteUser = async (id) => {
  return User.findByIdAndDelete(id);
};

exports.getTotalUsers = async () => {
  const total = await User.countDocuments();
  return { totalUsers: total };
};
