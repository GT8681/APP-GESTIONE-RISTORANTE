const Table = require('../../model/Table');
const Order = require('../../model/Order');

const getAllTables = async () => {
  return await Table.find().sort({ tableNumber: 1 });
};

const createTable = async (tableData) => {
  const { tableNumber, seats } = tableData;

  const existingTable = await Table.findOne({ tableNumber });
  if (existingTable) {
    throw new Error('Questo numero di tavolo esiste già.');
  }

  const newTable = new Table({ tableNumber, seats });
  await newTable.save();
  return newTable;
};

const updateTableStatus = async (tableId, status) => {
  const updatedTable = await Table.findByIdAndUpdate(
    tableId,
    { status },
    { new: true }
  );
  if (!updatedTable) {
    throw new Error('Tavolo non trovato.');
  }
  return updatedTable;
};

const getTableById = async (id) => {
  const table = await Table.findById(id);
  if (!table) {
    const error = new Error('Tavolo non trovato');
    error.statusCode = 404;
    throw error;
  }

  // Recupera l'ordine ancora aperto (né annullato né già servito/chiuso)
  const activeOrder = await Order.findOne({
    tableNumber: table.tableNumber,
    status: { $nin: ['annullato', 'servito'] },
  })
    .sort({ createdAt: -1 })
    .populate({
      path: 'items.menuItem',
      select: 'title price category',
    });

  return {
    ...table.toObject(),
    activeOrder: activeOrder || null,
  };
};

module.exports = {
  getAllTables,
  createTable,
  updateTableStatus,
  getTableById,
};
