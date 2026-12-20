const Order = require('../../model/Order');
const Table = require('../../model/Table');

const getTableBill = async (tableNumber) => {
  // Trova tutti gli ordini del tavolo che non sono stati ancora annullati
  const orders = await Order.find({ tableNumber, status: { $ne: 'annullato' } })
    .populate('items.menuItem');

  if (!orders || orders.length === 0) {
    throw new Error('Nessun ordine attivo trovato per questo tavolo.');
  }

  // Calcola il totale sommando i totali dei singoli ordini
  const totalAmount = orders.reduce((sum, order) => sum + order.totalAmount, 0);

  return {
    tableNumber,
    orders,
    totalAmount
  };
};

const closeTableBill = async (tableNumber) => {
  // 1. Trova e chiudi/segna come serviti gli ordini del tavolo
  await Order.updateMany(
    { tableNumber, status: { $ne: 'annullato' } },
    { status: 'servito' }
  );

  // 2. Libera il tavolo corrispondente
  const updatedTable = await Table.findOneAndUpdate(
    { tableNumber },
    { status: 'libero' },
    { new: true }
  );

  return {
    message: `Conto chiuso per il tavolo ${tableNumber} e tavolo liberato con successo.`,
    table: updatedTable
  };
};

module.exports = { getTableBill, closeTableBill };
