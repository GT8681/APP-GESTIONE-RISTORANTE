const mongoose = require('mongoose');

const tableSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: true,
    unique: true
  },
  seats: {
    type: Number,
    required: true,
    default: 4
  },
  status: {
    type: String,
    enum: ['libero', 'occupato', 'riservato'],
    default: 'libero'
  }
}, { timestamps: true });

module.exports = mongoose.model('Table', tableSchema);
