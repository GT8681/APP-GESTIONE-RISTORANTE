const authService = require('./authService');
const { OAuth2Client } = require('google-auth-library');
const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);
const User = require('../../model/User');
const jwt = require('jsonwebtoken');


const register = async (req, res) => {
  try {
    const result = await authService.registerUser(req.body);
    res.status(201).json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const login = async (req, res) => {

  try {
    const result = await authService.loginUser(req.body);
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    
    // 1. Verifica il token con Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    
    const payload = ticket.getPayload();
    const { email } = payload;

    // 2. Cerca l'utente nel DB
    let user = await User.findOne({ email });

    if (!user) {
      // Se non esiste, creiamolo come cameriere di default
      user = new User({
        username: email.split('@')[0],
        email: email,
        password: Math.random().toString(36).slice(-8), // Password casuale sicura
        role: 'waiter'
      });
      await user.save();
    }

    // 3. Genera il JWT dell'applicazione
    const appToken = jwt.sign(
      { userId: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({
      token: appToken,
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });

  } catch (error) {
    console.error('Errore Google Auth:', error);
    res.status(400).json({ error: 'Autenticazione con Google fallita sul server.' });
  }
};

module.exports = {
  register,
  login, 
  googleLogin
};

