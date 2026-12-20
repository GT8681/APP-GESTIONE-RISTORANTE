const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  tableNumber: {
    type: Number,
    required: false
  },
  waiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  items: [
    {
      menuItem: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'MenuItem',
        required: false
      },
      quantity: {
        type: Number,
        required: false,
        default: 1
      }
    }
  ],
  status: {
    type: String,
    enum: ['in_attesa', 'in_cucina', 'pronto', 'servito', 'annullato'],
    default: 'in_attesa'
  },
  totalAmount: {
    type: Number,
    required: false
  }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
