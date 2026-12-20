const express = require('express');
const router = express.Router();
const menuController = require('./menuController');
const { verifyToken, verifyRole } = require('../../middleware/authMiddleware');

router.get('/', menuController.getMenu);
router.post('/', verifyToken, verifyRole(['admin']), menuController.addMenuItem);
router.delete('/:id', verifyToken, verifyRole(['admin']), menuController.removeMenuItem);
router.put('/:id', verifyToken,verifyRole(['admin']), menuController.updateMenuItem);


module.exports = router;
