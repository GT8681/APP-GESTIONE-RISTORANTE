const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  category: { 
    type: String, 
    required: true,
    enum: ['Antipasti', 'Primi', 'Secondi', 'Contorni', 'Bevande', 'Dessert'] 
  },
  price: { type: Number, required: true },
  available: { type: Boolean, default: true },
  image: { type: String } // Qui potremo salvare l'URL dell'immagine (es. da Cloudinary)
}, { timestamps: true });

module.exports = mongoose.model('MenuItem', menuItemSchema);
