const express = require('express');
const Song = require('../models/Song');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// List songs (public for discovery)
router.get('/', async (req, res) => {
  try {
    const songs = await Song.find({}).sort({ createdAt: -1 });
    res.json({ songs });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create song (admin-only in future). For now, protect behind auth and role check when available.
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, artist, category } = req.body || {};
    if (!title || !artist || !category) return res.status(400).json({ message: 'Missing fields' });
    const song = await Song.create({ title, artist, category });
    res.status(201).json({ song });
  } catch (e) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
