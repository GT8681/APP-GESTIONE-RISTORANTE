const orderService = require('./orderService');

const createNewOrder = async (req, res) => {
  try {
    // req.user viene popolato dal middleware di autenticazione (verifyToken)
    const userId = req.user?.id || req.user?._id || null;
    const newOrder = await orderService.createOrder(req.body, userId);
    res.status(201).json({ message: 'Ordine creato con successo!', newOrder });
  } catch (err) {
    console.error("ERRORE BACKEND:", err);
    res.status(500).json({ error: err.message });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await orderService.getAllOrders();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero degli ordini.' });
  }
};

const changeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedOrder = await orderService.updateOrderStatus(id, status);
    res.json({ message: "Stato dell'ordine aggiornato!", updatedOrder });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const sendToKitchen = async (req, res) => {
  try {
    const { id } = req.params;
    const { items, tableId, tableNumber } = req.body;
    const updatedOrder = await orderService.sendOrderToKitchen(id, {
      items,
      tableId,
      tableNumber,
    });
    res.json({ message: 'Comanda inviata in cucina!', updatedOrder });
  } catch (err) {
    console.error("ERRORE INVIO CUCINA:", err);
    res.status(400).json({ error: err.message });
  }
};

const closeTable = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await orderService.closeTableBill(id);
    res.json({
      message: 'Conto chiuso e tavolo liberato con successo!',
      ...result,
    });
  } catch (err) {
    console.error('ERRORE CHIUSURA CONTO:', err);
    res.status(400).json({ error: err.message });
  }
};

module.exports = {
  createNewOrder,
  getOrders,
  changeStatus,
  sendToKitchen,
  closeTable,
};
