const express = require('express');
const router = express.Router();
const billController = require('./billsController');
const { verifyToken, verifyRole } = require('../../middleware/authMiddleware');

// Visualizza il conto del tavolo (accessibile a camerieri e admin)
router.get('/:tableNumber', verifyToken, verifyRole(['waiter', 'admin']), billController.getBill);

// Paga e chiude il conto, liberando il tavolo (riservato ad admin o camerieri)
router.post('/:tableNumber/pay', verifyToken, verifyRole(['waiter', 'admin']), billController.payBill);

module.exports = router;
