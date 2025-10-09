const express = require('express');
const router = express.Router();
const { getSummary, addTransaction, listTransactions, deleteTransaction, getRecent, getByCategory, getTimeSeries, exportExcel } = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');

router.get('/summary', protect, getSummary);
router.get('/', protect, listTransactions);
router.post('/', protect, addTransaction);
router.delete('/:id', protect, deleteTransaction);
router.get('/recent', protect, getRecent);
router.get('/categories', protect, getByCategory);
router.get('/timeseries', protect, getTimeSeries);
router.get('/export', protect, exportExcel);

module.exports = router;


