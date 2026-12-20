const express = require('express');
const router = express.Router();
const orderController = require('./orderController');
const { verifyToken, verifyRole } = require('../../middleware/authMiddleware');

// Tutti possono vedere gli ordini (camerieri, cucina, admin) e crearne uno
router.get('/', verifyToken, orderController.getOrders);
router.post('/', verifyToken, verifyRole(['waiter', 'admin']), orderController.createNewOrder);

// Invio della comanda in cucina (cameriere o admin)
router.patch('/:id/send-kitchen', verifyToken, verifyRole(['waiter', 'admin']), orderController.sendToKitchen);
router.post('/:id/send-kitchen', verifyToken, verifyRole(['waiter', 'admin']), orderController.sendToKitchen);

// Solo cucina o admin possono aggiornare lo stato dell'ordine (es. da 'in_attesa' a 'pronto')
router.patch('/:id/status', verifyToken, verifyRole(['kitchen', 'admin']), orderController.changeStatus);

// Solo camerieri o admin possono chiudere il conto e liberare il tavolo
router.post('/:id/close', verifyToken, verifyRole(['waiter', 'admin']), orderController.closeTable);


module.exports = router;
