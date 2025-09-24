const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const DATA_PATH = path.join(__dirname, '../../data/items.json');
const { mean } = require('../utils/stats');

// Simple in-memory cache
let cachedStats = null;
let lastMtime = null;

function computeStats(items) {
  return {
    total: items.length,
    averagePrice: mean(items.map(i => i.price))
  };
}

function updateCache() {
  fs.stat(DATA_PATH, (err, stats) => {
    if (err) return; // ignore
    if (!lastMtime || stats.mtimeMs !== lastMtime) {
      fs.readFile(DATA_PATH, (err, raw) => {
        if (err) return;
        try {
          const items = JSON.parse(raw);
          cachedStats = computeStats(items);
          lastMtime = stats.mtimeMs;
        } catch {}
      });
    }
  });
}

// Initial cache
updateCache();
// Watch for changes
fs.watch(DATA_PATH, updateCache);

// GET /api/stats
router.get('/', (req, res, next) => {
  if (cachedStats) {
    res.json(cachedStats);
  } else {
    // Fallback if cache not ready
    fs.readFile(DATA_PATH, (err, raw) => {
      if (err) return next(err);
      try {
        const items = JSON.parse(raw);
        res.json(computeStats(items));
      } catch (e) {
        next(e);
      }
    });
  }
});

module.exports = router;