const mongoose = require('mongoose');

const operationSchema = new mongoose.Schema({
  type: { type: String, required: true },
  cout: { type: Number, required: true },
  date: { type: Date, default: Date.now }
});

const maintenanceSchema = new mongoose.Schema({
  voiture_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Voiture', required: true },
  mecanicien_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  operations: [operationSchema],
  totalCout: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

maintenanceSchema.methods.calculerTotal = function() {
  this.totalCout = this.operations.reduce((s, op) => s + (op.cout || 0), 0);
  return this.totalCout;
}

module.exports = mongoose.model('Maintenance', maintenanceSchema);