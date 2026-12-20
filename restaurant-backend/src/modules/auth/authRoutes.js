const express = require('express');
const router = express.Router();
const { login, register, googleLogin } = require('./authController');

// Le tue rotte esistenti
router.post('/register', register);
router.post('/login', login);

// Nuova rotta per Google Auth
router.post('/google', googleLogin);

module.exports = router;
