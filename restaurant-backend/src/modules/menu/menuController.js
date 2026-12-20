const menuService = require('./menuService');

const getMenu = async (req, res) => {
  try {
    const items = await menuService.getAllMenuItems();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero del menu.' });
  }
};

const addMenuItem = async (req, res) => {
  try {
    const newItem = await menuService.createMenuItem(req.body);
    res.status(201).json({ message: 'Piatto aggiunto con successo!', newItem });
  } catch (err) {
    res.status(500).json({ error: 'Errore durante l\'aggiunta del piatto.' });
  }
};

const removeMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedItem = await menuService.deleteMenuItem(id);
    
    if (!deletedItem) {
      return res.status(404).json({ error: 'Piatto non trovato.' });
    }
    
    res.json({ message: 'Piatto eliminato con successo!' });
  } catch (err) {
    res.status(500).json({ error: "Errore durante l'eliminazione del piatto." });
  }
};
const updateMenuItem = async (req, res) => {
  try {
    const { id } = req.params;
    const updatedItem = await menuService.updateMenuItem(id, req.body);
    if (!updatedItem) return res.status(404).json({ error: 'Piatto non trovato.' });
    res.json({ message: 'Piatto aggiornato con successo!', updatedItem });
  } catch (err) {
    res.status(500).json({ error: "Errore durante l'aggiornamento del piatto." });
  }
};


module.exports = { getMenu, addMenuItem, removeMenuItem,updateMenuItem };

