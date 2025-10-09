const Transaction = require('../models/Transaction');
const ExcelJS = require('exceljs');

// GET /api/transactions/summary
// Private: requires auth
const getSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    const agg = await Transaction.aggregate([
      { $match: { user: Transaction.base.Types.ObjectId.createFromHexString(String(userId)) } },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
        },
      },
    ]);

    let income = 0;
    let expenses = 0;
    agg.forEach((row) => {
      if (row._id === 'income') income = row.total;
      if (row._id === 'expense') expenses = row.total;
    });

    const balance = income - expenses;

    res.status(200).json({
      success: true,
      data: {
        income,
        expenses,
        balance,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getSummary };

// POST /api/transactions
const addTransaction = async (req, res) => {
  try {
    const { amount, type, category, date, note } = req.body;
    if (!amount || !type) {
      return res.status(400).json({ success: false, message: 'amount and type are required' });
    }
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'type must be income or expense' });
    }
    const tx = await Transaction.create({
      user: req.user.id,
      amount,
      type,
      category: category || 'General',
      date: date ? new Date(date) : undefined,
      note: note || '',
    });
    res.status(201).json({ success: true, data: tx });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/transactions?type=income|expense&limit=50
const listTransactions = async (req, res) => {
  try {
    const { type } = req.query;
    const limit = Math.min(parseInt(req.query.limit || '50', 10), 100);
    const query = { user: req.user.id };
    if (type && ['income', 'expense'].includes(type)) query.type = type;
    const txs = await Transaction.find(query).sort({ date: -1, createdAt: -1 }).limit(limit);
    res.status(200).json({ success: true, data: txs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// DELETE /api/transactions/:id
const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndDelete({ _id: id, user: req.user.id });
    if (!tx) return res.status(404).json({ success: false, message: 'Not found' });
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/transactions/recent
const getRecent = async (req, res) => {
  try {
    const txs = await Transaction.find({ user: req.user.id }).sort({ date: -1, createdAt: -1 }).limit(10);
    res.status(200).json({ success: true, data: txs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/transactions/categories
const getByCategory = async (req, res) => {
  try {
    const agg = await Transaction.aggregate([
      { $match: { user: Transaction.base.Types.ObjectId.createFromHexString(String(req.user.id)) } },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.type': 1, total: -1 } },
    ]);
    res.status(200).json({ success: true, data: agg });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/transactions/timeseries?granularity=month|day
const getTimeSeries = async (req, res) => {
  try {
    const granularity = req.query.granularity === 'day' ? '%Y-%m-%d' : '%Y-%m';
    const agg = await Transaction.aggregate([
      { $match: { user: Transaction.base.Types.ObjectId.createFromHexString(String(req.user.id)) } },
      {
        $group: {
          _id: { period: { $dateToString: { format: granularity, date: '$date' } }, type: '$type' },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.period': 1 } },
    ]);
    res.status(200).json({ success: true, data: agg });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

// GET /api/transactions/export (Excel)
const exportExcel = async (req, res) => {
  try {
    const txs = await Transaction.find({ user: req.user.id }).sort({ date: -1 });
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Transactions');
    sheet.columns = [
      { header: 'Date', key: 'date', width: 20 },
      { header: 'Type', key: 'type', width: 10 },
      { header: 'Category', key: 'category', width: 20 },
      { header: 'Amount', key: 'amount', width: 12 },
      { header: 'Note', key: 'note', width: 30 },
    ];
    txs.forEach((t) => {
      sheet.addRow({ date: t.date, type: t.type, category: t.category, amount: t.amount, note: t.note || '' });
    });
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.xlsx"');
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

module.exports = { getSummary, addTransaction, listTransactions, deleteTransaction, getRecent, getByCategory, getTimeSeries, exportExcel };


