const billService = require('./billsService');

const getBill = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const bill = await billService.getTableBill(Number(tableNumber));
    res.json(bill);
  } catch (err) {
    res.status(404).json({ error: err.message });
  }
};

const payBill = async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const result = await billService.closeTableBill(Number(tableNumber));
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

module.exports = { getBill, payBill };
