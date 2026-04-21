const express = require('express');
const { requireAuth } = require('../middleware/auth');
const User = require('../models/User');
const Song = require('../models/Song');

const router = express.Router();

router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id).populate('likedSongs').populate('librarySongs');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ likedSongs: user.likedSongs, librarySongs: user.librarySongs });
});

router.post('/like/:songId', requireAuth, async (req, res) => {
  const { songId } = req.params;
  const song = await Song.findById(songId);
  if (!song) return res.status(404).json({ message: 'Song not found' });
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { likedSongs: song._id } });
  res.json({ message: 'Liked' });
});

router.post('/unlike/:songId', requireAuth, async (req, res) => {
  const { songId } = req.params;
  await User.findByIdAndUpdate(req.user.id, { $pull: { likedSongs: songId } });
  res.json({ message: 'Unliked' });
});

router.post('/add/:songId', requireAuth, async (req, res) => {
  const { songId } = req.params;
  const song = await Song.findById(songId);
  if (!song) return res.status(404).json({ message: 'Song not found' });
  await User.findByIdAndUpdate(req.user.id, { $addToSet: { librarySongs: song._id } });
  res.json({ message: 'Added to library' });
});

router.post('/remove/:songId', requireAuth, async (req, res) => {
  const { songId } = req.params;
  await User.findByIdAndUpdate(req.user.id, { $pull: { librarySongs: songId } });
  res.json({ message: 'Removed from library' });
});

module.exports = router;
