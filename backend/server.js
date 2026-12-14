import express from 'express';
import cors from 'cors';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 5000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';
const AUTH_TOKEN = process.env.ADMIN_TOKEN || 'bartanwala-owner-session-token';

const STORAGE_ROOT = process.env.STORAGE_DIR || __dirname;
const DATA_DIR = path.join(STORAGE_ROOT, 'data');
const UPLOADS_DIR = path.join(STORAGE_ROOT, 'uploads');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const INITIAL_STORE = {
  settings: {
    shopName: 'Bartanwala',
    heroTitleLine1: 'For the table,',
    heroTitleLine2: 'and all behind it.',
    tagline:
      'Fine crockery and dependable appliances, chosen piece by piece for homes that love to host.',
    visitTitleLine1: 'Come in.',
    visitTitleLine2: 'Stay for chai.',
    whatsappCtaText: 'Message us on WhatsApp',
    storyHeading: 'A house is remembered by the way it serves its guests.',
    storyBody:
      'Hold a cup to the light. Feel the weight of a plate. Hear a mixer before you buy it. Visit us and test everything with your own hands.',
    address: 'Main Market, Heritage Chowk',
    hours: '10 am to 8 pm, Monday to Saturday',
    phoneDisplay: '+91 98765 43210',
    whatsappNumber: '919876543210',
    marqueeText:
      'Crockery ✦ Electric Appliances ✦ Refrigerators ✦ Washing Machines ✦ Cookware ✦ Mixers ✦ Kettles ✦ '
  },
  categoryCovers: {},
  products: [
    {
      _id: 'prod-dinner-set-1',
      name: 'Dinner set',
      description: 'A full service for the family table, glazed to keep its shine.',
      originalPrice: 5999,
      price: 4999,
      category: 'Crockery & Tableware',
      subCategory: 'Dinner Sets',
      roomColor: '#0b2a22',
      imageUrl: '',
      inStock: true
    },
    {
      _id: 'prod-mixer-1',
      name: 'Mixer grinder',
      description: 'Heavy-duty motor with stainless steel jars for masalas, chutneys and batters.',
      originalPrice: 3999,
      price: 3299,
      category: 'Electric Appliances',
      subCategory: 'Mixer Grinders',
      roomColor: '#0b2a22',
      imageUrl: '',
      inStock: true
    },
    {
      _id: 'prod-kettle-1',
      name: 'Electric kettle',
      description: 'Fast-boil stainless steel kettle with auto shut-off for morning chai.',
      originalPrice: 1599,
      price: 1199,
      category: 'Electric Appliances',
      subCategory: 'Electric Kettles',
      roomColor: '#0b2a22',
      imageUrl: '',
      inStock: true
    },
    {
      _id: 'prod-toaster-1',
      name: 'Pop-up toaster',
      description: 'Even browning slots with removable crumb tray for quick breakfasts.',
      originalPrice: 2299,
      price: 1899,
      category: 'Electric Appliances',
      subCategory: 'Pop-up Toasters',
      roomColor: '#0b2a22',
      imageUrl: '',
      inStock: true
    }
  ]
};

function loadStore() {
  if (!fs.existsSync(STORE_FILE)) {
    fs.writeFileSync(STORE_FILE, JSON.stringify(INITIAL_STORE, null, 2), 'utf8');
    return JSON.parse(JSON.stringify(INITIAL_STORE));
  }
  try {
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      settings: { ...INITIAL_STORE.settings, ...(parsed.settings || {}) },
      categoryCovers: parsed.categoryCovers || {},
      products: Array.isArray(parsed.products) ? parsed.products : []
    };
  } catch {
    return JSON.parse(JSON.stringify(INITIAL_STORE));
  }
}

function saveStore(store) {
  const tempFile = STORE_FILE + '.tmp';
  fs.writeFileSync(tempFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tempFile, STORE_FILE);
}

let store = loadStore();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
    cb(null, unique + safeExt);
  }
});

const upload = multer({ storage });

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token || token !== AUTH_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

app.post('/api/login', (req, res) => {
  const { password } = req.body || {};
  if (String(password || '') !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Invalid password' });
  }
  res.json({ token: AUTH_TOKEN });
});

app.get('/api/storefront', (_req, res) => {
  res.json({
    products: store.products,
    settings: store.settings,
    categoryCovers: store.categoryCovers
  });
});

app.put('/api/settings', requireAuth, (req, res) => {
  store.settings = {
    ...store.settings,
    ...(req.body || {})
  };
  saveStore(store);
  res.json({ settings: store.settings });
});

app.post('/api/category-cover', requireAuth, upload.single('image'), (req, res) => {
  const category = String(req.body?.category || '').trim();
  if (!category) {
    return res.status(400).json({ error: 'Category is required' });
  }
  if (!req.file) {
    return res.status(400).json({ error: 'Image file is required' });
  }
  const imageUrl = '/uploads/' + req.file.filename;
  store.categoryCovers[category] = imageUrl;
  saveStore(store);
  res.json({ category, imageUrl, categoryCovers: store.categoryCovers });
});

app.post('/api/products', requireAuth, upload.single('image'), (req, res) => {
  const body = req.body || {};
  const priceNum = Number(body.price);
  const origNum = Number(body.originalPrice);

  const newProduct = {
    _id: 'prod-' + Date.now() + '-' + Math.round(Math.random() * 1e4),
    name: String(body.name || '').trim(),
    description: String(body.description || '').trim(),
    originalPrice: Number.isFinite(origNum) && origNum > 0 ? origNum : null,
    price: Number.isFinite(priceNum) && priceNum >= 0 ? priceNum : 0,
    category: String(body.category || 'Electric Appliances').trim(),
    subCategory: String(body.subCategory || '').trim(),
    roomColor: String(body.roomColor || '#0b2a22').trim(),
    imageUrl: req.file ? '/uploads/' + req.file.filename : '',
    inStock: body.inStock === false || body.inStock === 'false' ? false : true
  };

  store.products.unshift(newProduct);
  saveStore(store);
  res.status(201).json({ product: newProduct });
});

app.put('/api/products/:id', requireAuth, upload.single('image'), (req, res) => {
  const idx = store.products.findIndex((p) => p._id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const existing = store.products[idx];
  const body = req.body || {};

  let nextOriginalPrice = existing.originalPrice ?? null;
  if (body.originalPrice !== undefined) {
    const trimmedOrig = String(body.originalPrice).trim();
    if (trimmedOrig === '') {
      nextOriginalPrice = null;
    } else {
      const parsedOrig = Number(trimmedOrig);
      nextOriginalPrice = Number.isFinite(parsedOrig) && parsedOrig > 0 ? parsedOrig : null;
    }
  }

  let nextPrice = existing.price;
  if (body.price !== undefined && String(body.price).trim() !== '') {
    const parsedPrice = Number(body.price);
    if (Number.isFinite(parsedPrice) && parsedPrice >= 0) {
      nextPrice = parsedPrice;
    }
  }

  let nextInStock = existing.inStock;
  if (body.inStock !== undefined) {
    nextInStock = body.inStock === false || body.inStock === 'false' ? false : true;
  }

  const updated = {
    ...existing,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    description:
      body.description !== undefined ? String(body.description).trim() : existing.description,
    originalPrice: nextOriginalPrice,
    price: nextPrice,
    category: body.category !== undefined ? String(body.category).trim() : existing.category,
    subCategory:
      body.subCategory !== undefined ? String(body.subCategory).trim() : existing.subCategory,
    roomColor:
      body.roomColor !== undefined ? String(body.roomColor).trim() : existing.roomColor,
    inStock: nextInStock,
    imageUrl: req.file ? '/uploads/' + req.file.filename : existing.imageUrl
  };

  store.products[idx] = updated;
  saveStore(store);
  res.json({ product: updated });
});

app.delete('/api/products/:id', requireAuth, (req, res) => {
  const before = store.products.length;
  store.products = store.products.filter((p) => p._id !== req.params.id);
  if (store.products.length === before) {
    return res.status(404).json({ error: 'Product not found' });
  }
  saveStore(store);
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log('Bartanwala backend running at http://localhost:' + PORT);
  console.log('Persistent store file:', STORE_FILE);
  console.log('Persistent uploads folder:', UPLOADS_DIR);
});