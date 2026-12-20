const crypto = require('crypto');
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

async function buildUniqueUsername(email) {
  const base = (email.split('@')[0] || 'user')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, 20) || 'user';

  const exists = await User.exists({ username: base });
  if (!exists) return base;

  for (let i = 0; i < 5; i++) {
    const suffix = crypto.randomInt(100, 9999);
    const candidate = `${base.slice(0, 15)}_${suffix}`;
    if (!(await User.exists({ username: candidate }))) {
      return candidate;
    }
  }

  return `${base.slice(0, 12)}_${Date.now().toString(36)}`;
}

const googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Token Google mancante.' });
    }

    // 1. Verifica il token con Google
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const email = payload?.email?.toLowerCase();
    if (!email) {
      return res.status(400).json({ error: 'Email Google non disponibile.' });
    }

    // 2. Cerca l'utente nel DB (case-insensitive per sicurezza)
    let user = await User.findOne({ email });

    if (!user) {
      const username = await buildUniqueUsername(email);
      user = new User({
        username,
        email,
        password: crypto.randomBytes(16).toString('hex'),
        role: 'waiter',
      });

      try {
        await user.save();
      } catch (saveError) {
        // Race condition: se nel frattempo è stato creato con la stessa email, recuperalo
        if (saveError?.code === 11000 && saveError?.keyPattern?.email) {
          user = await User.findOne({ email });
        } else if (saveError?.code === 11000 && saveError?.keyPattern?.username) {
          user.username = `${username.slice(0, 12)}_${crypto.randomInt(1000, 9999)}`;
          await user.save();
        } else {
          throw saveError;
        }
      }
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
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Errore Google Auth:', error);
    res.status(400).json({ error: 'Autenticazione con Google fallita sul server.' });
  }
};

module.exports = {
  register,
  login,
  googleLogin,
};