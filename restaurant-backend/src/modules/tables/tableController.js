const tableService = require('./tableService');
const orderService = require('../orders/orderService'); // verifica il percorso relativo

const getTables = async (req, res) => {
  try {
    const tables = await tableService.getAllTables();
    res.json(tables);
  } catch (err) {
    res.status(500).json({ error: 'Errore nel recupero dei tavoli.' });
  }
};

const addTable = async (req, res) => {
  try {
    const newTable = await tableService.createTable(req.body);
    res.status(201).json({ message: 'Tavolo creato con successo!', newTable });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const changeStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const updatedTable = await tableService.updateTableStatus(id, status);
    res.json({ message: 'Stato del tavolo aggiornato!', updatedTable });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getTableById = async (req, res) => {
  try {
    const { id } = req.params;
    const table = await tableService.getTableById(id);
    res.status(200).json(table);
  } catch (err) {
    res.status(err.statusCode || 500).json({ error: err.message || 'Errore del server' });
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
  getTables,
  addTable,
  changeStatus,
  getTableById,
  closeTable,
};
