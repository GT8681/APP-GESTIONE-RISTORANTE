const User = require('../../model/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// register function

const registerUser = async (userData) => {
  const { username, password, role } = userData;
  
  const existingUser = await User.findOne({ username });
  if (existingUser) {
    throw new Error('Username già in uso.');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = new User({
    username,
    password: hashedPassword,
    role: role || 'waiter'
  });

  await newUser.save();
  return { message: 'Utente registrato con successo!' };
};

//login function

const loginUser = async (credentials) => {
  const { username, password } = credentials;

  const user = await User.findOne({ username });
  if (!user) {
    throw new Error('Utente non trovato.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error('Password errata.');
  }

  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  return {
    message: 'Login effettuato con successo!',
    token,
    user: { id: user._id, username: user.username, role: user.role }
  };
};

module.exports = { registerUser, loginUser };
