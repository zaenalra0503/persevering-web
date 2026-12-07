import { PRODUCTS as STATIC_PRODUCTS } from '../data/products';

export const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:4000').replace(/\/$/, '');

export const resolveImageUrl = (img) => {
  if (!img) return '/assets/01_persevering_hoodie.jpg';
  if (img.startsWith('http://') || img.startsWith('https://')) return img;
  if (img.startsWith('/uploads/')) return `${API_BASE}${img}`;
  return img;
};

export async function fetchProducts() {
  try {
    const res = await fetch(`${API_BASE}/api/products`);
    if (!res.ok) throw new Error('Failed to fetch products');
    const data = await res.json();
    return { products: data.products || STATIC_PRODUCTS, fromBackend: true };
  } catch {
    return { products: STATIC_PRODUCTS, fromBackend: false };
  }
}

export async function loginAdmin(password) {
  const res = await fetch(`${API_BASE}/api/admin/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login gagal');
  return data.token;
}

export async function createProduct(token, formData) {
  const res = await fetch(`${API_BASE}/api/products`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menambah produk');
  return data.product;
}

export async function updateProduct(token, id, formData) {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal mengupdate produk');
  return data.product;
}

export async function deleteProduct(token, id) {
  const res = await fetch(`${API_BASE}/api/products/${id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menghapus produk');
  return data;
}
