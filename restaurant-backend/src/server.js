require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const authRoutes = require('./modules/auth/authRoutes');
const menuRoutes = require('./modules/menu/menuRoutes');
const orderRoutes = require('./modules/orders/orderRoutes');
const tableRoutes = require('./modules/tables/tableRoutes');
const billRoutes = require('./modules/bills/billsRoutes');

const app = express();

// Middleware
const allowedOrigins = [
  process.env.CORS_ORIGIN,
  'http://localhost:5173',
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origine non consentita da CORS'));
    },
    credentials: true,
  })
);
app.use(express.json());

const mongoUri = process.env.MONGO_Resturant;

if (!mongoUri) {
  console.error('❌ Variabile MONGO_Resturant mancante nel .env o su Render');
  process.exit(1);
}

// Connect to MongoDB
mongoose
  .connect(mongoUri)
  .then((conn) => console.log(`📦 MongoDB connesso -> DB: ${conn.connection.name}`))
  .catch((err) => {
    console.error('❌ Errore connessione MongoDB:', err.message);
    process.exit(1);
  });

// Routes
app.get('/', (req, res) => {
  res.send('API del ristorante in funzione....');
});
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/bills', billRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
