const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cookieParser = require('cookie-parser');

dotenv.config();

const app = express();

app.use(express.json());
app.use(cookieParser());

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/music_hub';
const PORT = process.env.PORT || 3000;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    // Seed songs if empty
    const Song = require('./src/models/Song');
    Song.estimatedDocumentCount().then(async (count) => {
      if (count === 0) {
        await Song.insertMany([
          { title: 'Summer Breeze', artist: 'Maria Johnson', category: 'Pop Hits' },
          { title: 'Midnight Drive', artist: 'The Night Owls', category: 'Jazz Vibes' },
          { title: 'Urban Dreams', artist: 'City Beats', category: 'Followood Beats' },
          { title: 'Golden Hours', artist: 'Sunset Sounds', category: 'Rock Classics' },
          { title: 'Ocean Waves', artist: 'Coastal Vibes', category: 'Electronic Waves' }
        ]);
        console.log('Seeded sample songs');
      }
    }).catch(() => {});
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/songs', require('./src/routes/songs'));
app.use('/api/library', require('./src/routes/library'));

app.use(express.static(__dirname));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
