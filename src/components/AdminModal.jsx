import {
  ArrowLeft,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { CATEGORIES, formatIDR } from '../data/products';
import {
  createProduct,
  deleteProduct,
  loginAdmin,
  resolveImageUrl,
  updateProduct,
} from '../lib/api';

const ALL_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];
const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== 'All');

const EMPTY_FORM = {
  name: '',
  category: 'Graphic Tees',
  price: '',
  originalPrice: '',
  badge: '',
  color: '',
  fabric: '100% Cotton Combed 24s (195 GSM)',
  print: 'High-Density Soft Plastisol',
  sizes: ['S', 'M', 'L', 'XL'],
  description: '',
};

export default function AdminModal({
  isOpen,
  onClose,
  products,
  backendOnline,
  onRefresh,
}) {
  const [token, setToken] = useState(() => sessionStorage.getItem('prs_admin_token') || '');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [mode, setMode] = useState('list'); // 'list' | 'form'
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const nextToken = await loginAdmin(password);
      sessionStorage.setItem('prs_admin_token', nextToken);
      setToken(nextToken);
      setPassword('');
    } catch (err) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('prs_admin_token');
    setToken('');
    setMode('list');
  };

  const openCreateForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setImageFile(null);
    setImagePreview('');
    setStatusMsg('');
    setMode('form');
  };

  const openEditForm = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      category: product.category || 'Graphic Tees',
      price: String(product.price || ''),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      badge: product.badge || '',
      color: product.color || '',
      fabric: product.fabric || '',
      print: product.print || '',
      sizes: Array.isArray(product.sizes) ? product.sizes : ['S', 'M', 'L', 'XL'],
      description: product.description || '',
    });
    setImageFile(null);
    setImagePreview(resolveImageUrl(product.image));
    setStatusMsg('');
    setMode('form');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const toggleSize = (size) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(size);
      const nextSizes = exists
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size];
      return { ...prev, sizes: nextSizes.length > 0 ? nextSizes : [size] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('category', form.category);
      fd.append('price', form.price);
      fd.append('originalPrice', form.originalPrice);
      fd.append('badge', form.badge);
      fd.append('color', form.color);
      fd.append('fabric', form.fabric);
      fd.append('print', form.print);
      fd.append('sizes', JSON.stringify(form.sizes));
      fd.append('description', form.description);
      if (imageFile) {
        fd.append('image', imageFile);
      }

      if (editingId) {
        await updateProduct(token, editingId, fd);
      } else {
        await createProduct(token, fd);
      }

      await onRefresh();
      setMode('list');
    } catch (err) {
      if (err.message.toLowerCase().includes('unauthorized')) {
        handleLogout();
      }
      setStatusMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Hapus produk "${product.name}"?`)) return;
    setLoading(true);
    try {
      await deleteProduct(token, product.id);
      await onRefresh();
    } catch (err) {
      if (err.message.toLowerCase().includes('unauthorized')) {
        handleLogout();
      }
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/85 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border border-white/15 bg-[#121212] sm:max-w-4xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-3">
            {mode === 'form' && token && (
              <button
                type="button"
                onClick={() => setMode('list')}
                className="rounded-lg p-1.5 text-[#F5F2EB]/70 hover:bg-white/10 hover:text-white"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div>
              <h2 className="font-display text-2xl tracking-wider text-[#F5F2EB]">
                ADMIN PANEL — KELOLA PRODUK
              </h2>
              <p className="text-[11px] text-[#F5F2EB]/55">
                Status Backend:{' '}
                <span className={backendOnline ? 'text-emerald-400' : 'text-amber-400'}>
                  {backendOnline ? 'Terhubung (Live API)' : 'Offline (Jalankan backend terlebih dahulu)'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#F5F2EB]/80 hover:border-red-400/50 hover:text-red-400"
              >
                <LogOut size={14} />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-1.5 text-[#F5F2EB]/60 hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {!backendOnline ? (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-sm text-amber-200">
              <p className="font-bold">Backend API belum aktif</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                Untuk upload atau edit produk, jalankan server backend di folder{' '}
                <code className="rounded bg-black/40 px-1.5 py-0.5">backend</code> dengan perintah{' '}
                <code className="rounded bg-black/40 px-1.5 py-0.5">npm start</code> (port 4000).
              </p>
            </div>
          ) : !token ? (
            /* LOGIN VIEW */
            <form onSubmit={handleLogin} className="mx-auto max-w-sm py-8">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#C8A253]/40 bg-[#C8A253]/10">
                <Lock size={24} className="text-[#C8A253]" />
              </div>
              <h3 className="mt-4 text-center font-display text-3xl text-[#F5F2EB]">
                LOGIN ADMIN
              </h3>
              <p className="mt-1 text-center text-xs text-[#F5F2EB]/60">
                Masukkan password admin (default: <code className="text-[#C8A253]">persevering2026</code>)
              </p>

              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password Admin"
                required
                className="mt-5 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:border-[#C8A253] focus:outline-none"
              />

              {authError && (
                <p className="mt-2 text-center text-xs text-red-400">{authError}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-4 w-full rounded-xl bg-[#C8A253] py-3 text-xs font-bold tracking-widest text-[#0D0D0D] uppercase transition hover:bg-[#d8b467] disabled:opacity-50"
              >
                {loading ? 'Memeriksa...' : 'Masuk ke Admin'}
              </button>
            </form>
          ) : mode === 'list' ? (
            /* PRODUCT LIST VIEW */
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-[#F5F2EB]/65">
                  Total <strong className="text-white">{products.length}</strong> produk terdaftar
                </p>
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#C8A253] px-4 py-2.5 text-xs font-bold tracking-wider text-[#0D0D0D] uppercase hover:bg-[#d8b467]"
                >
                  <Plus size={16} />
                  Upload Produk Baru
                </button>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                  >
                    <img
                      src={resolveImageUrl(product.image)}
                      alt={product.name}
                      className="h-16 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#F5F2EB]">
                        {product.name}
                      </p>
                      <p className="text-[11px] text-[#C8A253]">{product.category}</p>
                      <p className="mt-0.5 text-xs font-bold text-white">
                        {formatIDR(product.price)}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="rounded-lg border border-white/15 p-2 text-[#F5F2EB]/80 hover:border-[#C8A253] hover:text-[#C8A253]"
                        title="Edit Produk"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="rounded-lg border border-white/15 p-2 text-[#F5F2EB]/70 hover:border-red-400 hover:text-red-400"
                        title="Hapus Produk"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* CREATE / EDIT FORM */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                {/* Image Upload */}
                <div className="md:col-span-4">
                  <label className="block text-xs font-semibold tracking-wider text-[#F5F2EB]/80 uppercase">
                    Foto Produk
                  </label>
                  <label className="mt-2 flex aspect-[4/5] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-white/20 bg-white/[0.02] transition hover:border-[#C8A253]">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="p-4 text-center">
                        <ImagePlus size={28} className="mx-auto text-[#C8A253]" />
                        <p className="mt-2 text-xs font-medium text-[#F5F2EB]/80">
                          Klik untuk upload foto
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#F5F2EB]/45">
                          JPG / PNG / WEBP (Maks 5MB)
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Fields */}
                <div className="space-y-3.5 md:col-span-8">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Nama Produk *
                      </label>
                      <input
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Contoh: Heritage Oversized Tee"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Kategori *
                      </label>
                      <select
                        value={form.category}
                        onChange={(e) => setForm({ ...form, category: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-[#1B1B1B] px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      >
                        {PRODUCT_CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Harga (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        min="1000"
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        placeholder="229000"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Harga Coret (Opsional)
                      </label>
                      <input
                        type="number"
                        value={form.originalPrice}
                        onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                        placeholder="269000"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Badge (Opsional)
                      </label>
                      <input
                        type="text"
                        value={form.badge}
                        onChange={(e) => setForm({ ...form, badge: e.target.value })}
                        placeholder="New Arrival"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Warna
                      </label>
                      <input
                        type="text"
                        value={form.color}
                        onChange={(e) => setForm({ ...form, color: e.target.value })}
                        placeholder="Jet Black"
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Bahan
                      </label>
                      <input
                        type="text"
                        value={form.fabric}
                        onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                        Sablon
                      </label>
                      <input
                        type="text"
                        value={form.print}
                        onChange={(e) => setForm({ ...form, print: e.target.value })}
                        className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                      Ukuran Tersedia
                    </label>
                    <div className="mt-1.5 flex flex-wrap gap-2">
                      {ALL_SIZES.map((s) => {
                        const checked = form.sizes.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            onClick={() => toggleSize(s)}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition ${
                              checked
                                ? 'border-[#C8A253] bg-[#C8A253] text-[#0D0D0D]'
                                : 'border-white/15 bg-white/5 text-[#F5F2EB]/70'
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#F5F2EB]/75 uppercase">
                      Deskripsi
                    </label>
                    <textarea
                      rows={3}
                      value={form.description}
                      onChange={(e) => setForm({ ...form, description: e.target.value })}
                      placeholder="Ceritakan detail desain dan kenyamanan produk..."
                      className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-white focus:border-[#C8A253] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {statusMsg && (
                <p className="text-xs font-medium text-red-400">{statusMsg}</p>
              )}

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="rounded-xl border border-white/15 px-5 py-2.5 text-xs font-bold text-[#F5F2EB]/80 uppercase hover:bg-white/5"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#C8A253] px-6 py-2.5 text-xs font-bold tracking-wider text-[#0D0D0D] uppercase hover:bg-[#d8b467] disabled:opacity-50"
                >
                  {loading
                    ? 'Menyimpan...'
                    : editingId
                    ? 'Simpan Perubahan'
                    : 'Upload Produk'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
