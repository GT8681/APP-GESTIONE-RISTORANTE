const express = require('express');
const router = express.Router();
const tableController = require('./tableController');
const { verifyToken, verifyRole } = require('../../middleware/authMiddleware');

router.get('/', verifyToken, tableController.getTables);
router.get('/:id', verifyToken, tableController.getTableById); 
router.post('/', verifyToken, verifyRole(['admin']), tableController.addTable);
router.patch('/:id/status', verifyToken, verifyRole(['waiter', 'admin']), tableController.changeStatus);
router.post('/:id/close', verifyToken, verifyRole(['waiter', 'admin']), tableController.closeTable);



module.exports = router;
