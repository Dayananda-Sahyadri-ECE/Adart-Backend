const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');
const Razorpay = require('razorpay');
const { v4: uuidv4 } = require('uuid');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'changeme-super-secret';

const DATA_FILE = path.join(__dirname, 'data', 'artworks.json');
const PUBLIC_DIR = path.join(__dirname, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');

// Ensure uploads folder exists
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Razorpay instance
const rzp = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || ''
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '');
    cb(null, `${Date.now()}-${Math.round(Math.random()*1e9)}${ext}`);
  }
});
const upload = multer({ storage });

// Helper: read & write artworks
function readArtworks() {
  if (!fs.existsSync(DATA_FILE)) return [];
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw || '[]');
  } catch {
    return [];
  }
}
function writeArtworks(arr) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(arr, null, 2), 'utf-8');
}

// ---------- API ----------

// List artworks
app.get('/api/artworks', (req, res) => {
  const artworks = readArtworks();
  res.json(artworks);
});

// Create artwork (admin)
app.post('/api/artworks', upload.single('image'), (req, res) => {
  const token = req.headers['x-admin-token'] || req.body.adminToken;
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized' });

  const { title, price, category, description, stock } = req.body;
  if (!title || !price) return res.status(400).json({ error: 'title and price are required' });
  if (!req.file) return res.status(400).json({ error: 'image is required' });

  const id = uuidv4();
  const imageUrl = `/uploads/${req.file.filename}`;

  const newItem = {
    id,
    title,
    price: Number(price),
    category: category || 'General',
    description: description || '',
    imageUrl,
    stock: Number(stock ?? 10),
    createdAt: Date.now(),
    featured: false
  };

  const list = readArtworks();
  list.push(newItem);
  writeArtworks(list);

  res.json({ ok: true, item: newItem });
});

// Toggle featured (admin)
app.post('/api/artworks/:id/featured', (req, res) => {
  const token = req.headers['x-admin-token'] || req.body.adminToken;
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized' });

  const id = req.params.id;
  const list = readArtworks();
  const idx = list.findIndex(a => a.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  list[idx].featured = !list[idx].featured;
  writeArtworks(list);
  res.json({ ok: true, item: list[idx] });
});

// Delete artwork (admin)
app.delete('/api/artworks/:id', (req, res) => {
  const token = req.headers['x-admin-token'];
  if (token !== ADMIN_TOKEN) return res.status(401).json({ error: 'Unauthorized' });

  const id = req.params.id;
  const list = readArtworks();
  const item = list.find(a => a.id === id);
  if (!item) return res.status(404).json({ error: 'Not found' });

  // Try to remove image file
  const imgPath = path.join(PUBLIC_DIR, item.imageUrl.replace(/^\//, ''));
  if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);

  const filtered = list.filter(a => a.id !== id);
  writeArtworks(filtered);
  res.json({ ok: true });
});

// Create Razorpay order
app.post('/api/create-order', async (req, res) => {
  try {
    const { amount } = req.body; // amount in paise
    if (!amount || amount < 100) {
      return res.status(400).json({ error: 'Invalid amount' });
    }

    const order = await rzp.orders.create({
      amount: Math.round(amount), // already paise
      currency: 'INR',
      receipt: `adart_${Date.now()}`,
      notes: { platform: 'AdArt' }
    });

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY_ID
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to create order' });
  }
});

// Health
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.listen(PORT, () => {
  console.log(`AdArt server running at http://localhost:${PORT}`);
});
