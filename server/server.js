require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDb, db } = require('./db');

const authRoutes = require('./routes/auth');
const itemRoutes = require('./routes/items');
const claimRoutes = require('./routes/claims');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
const fs = require('fs');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'UCU Campus Lost and Found API',
    storageMode: db.isUsingFallback() ? 'local_persistent' : 'mysql'
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/admin', adminRoutes);

// Optional mock upload endpoint for client pictures
app.post('/api/upload', (req, res) => {
  // Simple payload image acceptance for demo/photos
  const { imageBase64, filename } = req.body;
  if (!imageBase64) {
    return res.status(400).json({ success: false, error: 'No image provided.' });
  }
  try {
    const ext = (filename && filename.split('.').pop()) || 'png';
    const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(cleanBase64, 'base64');
    const safeName = `img_${Date.now()}_${Math.floor(Math.random() * 1000)}.${ext}`;
    const targetPath = path.join(uploadsDir, safeName);
    fs.writeFileSync(targetPath, buffer);
    return res.json({ success: true, url: `/uploads/${safeName}` });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Failed to save image.' });
  }
});

// Serve built client frontend if dist exists
const clientDistPath = path.join(__dirname, '../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// Central Error Handler
app.use((err, req, res, next) => {
  console.error('[Global Error]', err);
  res.status(500).json({
    success: false,
    error: 'An unexpected server error occurred.'
  });
});

// Start Server
async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` UCU Campus Lost & Found Backend Server`);
    console.log(` Status: Running on http://localhost:${PORT}`);
    console.log(` Database: ${db.isUsingFallback() ? 'Persistent Local Store' : 'MySQL (ucu_lost_found)'}`);
    console.log(`=======================================================`);
  });
}

if (require.main === module) {
  start();
}

module.exports = { app, start };
