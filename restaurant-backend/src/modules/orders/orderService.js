const Order = require('../../model/Order');
const Table = require('../../model/Table'); 
const MenuItem = require('../../model/MenuItem');


// Function to mark a table as occupied
const occupyTable = async (tableNumber) => {
  if (tableNumber === undefined || tableNumber === null) return;

  await Table.findOneAndUpdate(
    { tableNumber: Number(tableNumber) },
    { status: 'occupato' }, 
    { new: true }
  );
};


// Function to create a new order or update an existing one
const createOrder = async (orderData, userId) => {
  const { tableNumber, items, totalAmount } = orderData;

  const existingOrder = await Order.findOne({
    tableNumber: Number(tableNumber),
    status: { $nin: ['annullato', 'servito'] },
  });

  if (existingOrder) {
    if (!existingOrder.items) {
      existingOrder.items = [];
    }

    for (const newItem of items) {
      const newItemId = String(newItem.menuItem);
      const itemIndex = existingOrder.items.findIndex((i) => {
        if (!i.menuItem) return false;
        return String(i.menuItem) === newItemId;
      });

      if (itemIndex > -1) {
        existingOrder.items[itemIndex].quantity += Number(newItem.quantity) || 1;
      } else {
        existingOrder.items.push(newItem);
      }
    }

    existingOrder.totalAmount =
      (Number(existingOrder.totalAmount) || 0) + (Number(totalAmount) || 0);

    await existingOrder.save();
    await occupyTable(tableNumber);

    return await Order.findById(existingOrder._id)
      .populate('waiter', 'username role')
      .populate('items.menuItem');
  }

  const newOrder = new Order({
    tableNumber: Number(tableNumber),
    items,
    totalAmount,
    waiter: userId,
    status: 'in_attesa',
  });

  await newOrder.save();
  await occupyTable(tableNumber);

  return await Order.findById(newOrder._id)
    .populate('waiter', 'username role')
    .populate('items.menuItem');
};

const getAllOrders = async () => {
  return await Order.find()
    .populate('waiter', 'username role')
    .populate('items.menuItem');
};


// Function to update the status of an order
const updateOrderStatus = async (orderId, status) => {
  const updatedOrder = await Order.findByIdAndUpdate(
    orderId,
    { status },
    { new: true, runValidators: true }
  )
    .populate('waiter', 'username role')
    .populate('items.menuItem');

  if (!updatedOrder) {
    throw new Error('Ordine non trovato.');
  }
  return updatedOrder;
};


// Function to send an order to the kitchen
const sendOrderToKitchen = async (orderId, { items, tableNumber } = {}) => {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new Error('Ordine non trovato.');
  }

  if (Array.isArray(items) && items.length > 0) {
    order.items = items;
    order.totalAmount = await calculateOrderTotal(order.items);

  }

  if (!order.items || order.items.length === 0) {
    throw new Error('Impossibile inviare in cucina una comanda vuota.');
  }

  if (tableNumber !== undefined && tableNumber !== null) {
    order.tableNumber = Number(tableNumber);
  }

  order.status = 'in_cucina';

  await order.save();
  await occupyTable(order.tableNumber);

  return await Order.findById(order._id)
    .populate('waiter', 'username role')
    .populate('items.menuItem');
};


// Utility function to calculate the total amount of an order based on its items
const calculateOrderTotal = async (items = []) => {
  let total = 0;

  for (const item of items) {
    const qty = Number(item.quantity || 1);
    let unitPrice = 0;

    if (item.menuItem && typeof item.menuItem === 'object' && item.menuItem.price !== undefined) {
      unitPrice = Number(item.menuItem.price || 0);
    } else if (item.menuItem) {
      const dish = await MenuItem.findById(item.menuItem).lean();
      unitPrice = Number(dish?.price || 0);
    }

    total += unitPrice * qty;
  }

  return Number(total.toFixed(2));
};


// Function to close the bill for a table, marking the order as served and freeing the table
const closeTableBill = async (tableId) => {
  const table = await Table.findById(tableId);
  if (!table) {
    throw new Error('Tavolo non trovato.');
  }

  // Trova l'ordine attivo del tavolo (non ancora servito o annullato)
  const activeOrder = await Order.findOne({
    tableNumber: table.tableNumber,
    status: { $nin: ['servito', 'annullato'] },
  }).sort({ createdAt: -1 });

  let closedOrder = null;

  if (activeOrder) {
    activeOrder.totalAmount = await calculateOrderTotal(activeOrder.items);
    activeOrder.status = 'servito';
    await activeOrder.save();

    closedOrder = await Order.findById(activeOrder._id)
      .populate('waiter', 'username role')
      .populate('items.menuItem');
  }

  // Libera il tavolo
  const updatedTable = await Table.findByIdAndUpdate(
    tableId,
    { status: 'libero' },
    { new: true }
  );

  return {
    table: updatedTable,
    closedOrder,
  };
};



module.exports = {
  createOrder,
  getAllOrders,
  updateOrderStatus,
  sendOrderToKitchen,
  calculateOrderTotal,
  closeTableBill,
};
