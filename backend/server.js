import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import multer from 'multer';
import { INITIAL_PRODUCTS } from './seedProducts.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 4000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'persevering2026';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

const DATA_DIR = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'products.json');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure required directories exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Seed initial products if products.json does not exist
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(INITIAL_PRODUCTS, null, 2), 'utf-8');
}

const readProducts = () => {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

const writeProducts = (products) => {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2), 'utf-8');
};

// Simple in-memory session tokens (valid until server restart)
const activeTokens = new Set();

const requireAdmin = (req, res, next) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token || !activeTokens.has(token)) {
    return res.status(401).json({ error: 'Unauthorized: Silakan login sebagai admin terlebih dahulu.' });
  }
  return next();
};

// Multer storage for product image uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // max 5MB
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Format gambar harus JPG, PNG, atau WEBP.'));
    }
  },
});

const app = express();

app.use(
  cors({
    origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN.split(',').map((s) => s.trim()),
  })
);
app.use(express.json());
app.use('/uploads', express.static(UPLOADS_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'persevering-backend' });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (!password || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Password admin salah.' });
  }
  const token = crypto.randomBytes(24).toString('hex');
  activeTokens.add(token);
  return res.json({ token });
});

// List products
app.get('/api/products', (req, res) => {
  const { category, search } = req.query;
  let products = readProducts();

  if (category && category !== 'All') {
    products = products.filter((p) => p.category === category);
  }
  if (search) {
    const q = String(search).trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.color && p.color.toLowerCase().includes(q))
    );
  }
  res.json({ products });
});

// Helper to parse sizes from form-data (JSON string or comma-separated)
const parseSizes = (rawSizes) => {
  if (Array.isArray(rawSizes)) return rawSizes;
  if (!rawSizes) return ['S', 'M', 'L', 'XL'];
  try {
    const parsed = JSON.parse(rawSizes);
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // fallback to comma-separated
  }
  return String(rawSizes)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
};

// Create product + upload image
app.post('/api/products', requireAdmin, upload.single('image'), (req, res) => {
  const {
    name,
    category,
    price,
    originalPrice,
    badge,
    color,
    fabric,
    print,
    sizes,
    description,
    imageUrl,
  } = req.body;

  if (!name || !category || !price) {
    return res.status(400).json({ error: 'Nama, kategori, dan harga produk wajib diisi.' });
  }

  let resolvedImage = imageUrl || '/assets/01_persevering_hoodie.jpg';
  if (req.file) {
    resolvedImage = `/uploads/${req.file.filename}`;
  }

  const newProduct = {
    id: `prs-${Date.now().toString(36)}`,
    name: String(name).trim(),
    category: String(category).trim(),
    price: Number(price),
    ...(originalPrice ? { originalPrice: Number(originalPrice) } : {}),
    ...(badge ? { badge: String(badge).trim() } : {}),
    color: String(color || 'Jet Black').trim(),
    fabric: String(fabric || '100% Cotton Combed 24s').trim(),
    print: String(print || 'High-Density Screenprint').trim(),
    sizes: parseSizes(sizes),
    image: resolvedImage,
    description: String(description || '').trim(),
  };

  const products = readProducts();
  products.unshift(newProduct);
  writeProducts(products);

  return res.status(201).json({ product: newProduct });
});

// Update existing product (with optional new image)
app.put('/api/products/:id', requireAdmin, upload.single('image'), (req, res) => {
  const { id } = req.params;
  const products = readProducts();
  const idx = products.findIndex((p) => p.id === id);

  if (idx === -1) {
    return res.status(404).json({ error: 'Produk tidak ditemukan.' });
  }

  const existing = products[idx];
  const {
    name,
    category,
    price,
    originalPrice,
    badge,
    color,
    fabric,
    print,
    sizes,
    description,
    imageUrl,
  } = req.body;

  let resolvedImage = existing.image;
  if (req.file) {
    resolvedImage = `/uploads/${req.file.filename}`;
    // Clean up previous uploaded file if it was in /uploads/
    if (existing.image && existing.image.startsWith('/uploads/')) {
      const oldPath = path.join(UPLOADS_DIR, path.basename(existing.image));
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }
  } else if (imageUrl) {
    resolvedImage = imageUrl;
  }

  const updated = {
    ...existing,
    name: name !== undefined ? String(name).trim() : existing.name,
    category: category !== undefined ? String(category).trim() : existing.category,
    price: price !== undefined ? Number(price) : existing.price,
    color: color !== undefined ? String(color).trim() : existing.color,
    fabric: fabric !== undefined ? String(fabric).trim() : existing.fabric,
    print: print !== undefined ? String(print).trim() : existing.print,
    sizes: sizes !== undefined ? parseSizes(sizes) : existing.sizes,
    description: description !== undefined ? String(description).trim() : existing.description,
    image: resolvedImage,
  };

  if (originalPrice !== undefined) {
    if (originalPrice === '' || Number(originalPrice) <= 0) {
      delete updated.originalPrice;
    } else {
      updated.originalPrice = Number(originalPrice);
    }
  }

  if (badge !== undefined) {
    if (String(badge).trim() === '') {
      delete updated.badge;
    } else {
      updated.badge = String(badge).trim();
    }
  }

  products[idx] = updated;
  writeProducts(products);

  return res.json({ product: updated });
});

// Delete product
app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const products = readProducts();
  const target = products.find((p) => p.id === id);

  if (!target) {
    return res.status(404).json({ error: 'Produk tidak ditemukan.' });
  }

  if (target.image && target.image.startsWith('/uploads/')) {
    const filePath = path.join(UPLOADS_DIR, path.basename(target.image));
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, () => {});
    }
  }

  const next = products.filter((p) => p.id !== id);
  writeProducts(next);

  return res.json({ deletedId: id });
});

// Error handler (including multer file size/type errors)
app.use((err, _req, res, _next) => {
  res.status(400).json({ error: err.message || 'Terjadi kesalahan pada server.' });
});

app.listen(PORT, () => {
  console.log(`PERSEVERING Backend API running at http://localhost:${PORT}`);
});
