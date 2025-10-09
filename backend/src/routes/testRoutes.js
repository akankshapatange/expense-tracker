const express = require('express');
const router = express.Router();
const Test = require('../models/Test');

// Create a test document
router.post('/', async (req, res, next) => {
  try {
    const { name } = req.body;
    const doc = await Test.create({ name: name || 'hello-world' });
    res.status(201).json({ success: true, data: doc });
  } catch (err) {
    next(err);
  }
});

// Get all test documents
router.get('/', async (req, res, next) => {
  try {
    const docs = await Test.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: docs.length, data: docs });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
