const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../../data/items.json');

// Utility to read data asynchronously
function readDataAsync() {
  return new Promise((resolve, reject) => {
    fs.readFile(DATA_PATH, (err, raw) => {
      if (err) return reject(err);
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
  });
}

// Utility to write data asynchronously
function writeDataAsync(data) {
  return new Promise((resolve, reject) => {
    fs.writeFile(DATA_PATH, JSON.stringify(data, null, 2), err => {
      if (err) return reject(err);
      resolve();
    });
  });
}

// GET /api/items
router.get('/', async (req, res, next) => {
  try {
    const data = await readDataAsync();
    const { limit = 20, page = 1, q } = req.query;
    let results = data;

    if (q) {
      results = results.filter(item => item.name.toLowerCase().includes(q.toLowerCase()));
    }

    const pageInt = Math.max(1, parseInt(page));
    const limitInt = Math.max(1, parseInt(limit));
    const start = (pageInt - 1) * limitInt;
    const end = start + limitInt;
    const pagedResults = results.slice(start, end);

    res.json({
      items: pagedResults,
      total: results.length,
      page: pageInt,
      limit: limitInt
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/items/:id
router.get('/:id', async (req, res, next) => {
  try {
    const data = await readDataAsync();
    const item = data.find(i => i.id === parseInt(req.params.id));
    if (!item) {
      return res.status(404).json({ error: 'Item not found' });
    }
    res.json(item);
  } catch (err) {
    next(err);
  }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  try {
    // TODO: Validate payload (intentional omission)
    const item = req.body;
    const data = await readDataAsync();
    item.id = Date.now();
    data.push(item);
    await writeDataAsync(data);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
});

module.exports = router;