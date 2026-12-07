import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  Check,
  Flame,
  Lock,
  Plus,
  Ruler,
  Shield,
  SlidersHorizontal,
  Truck,
} from 'lucide-react';
import AdminModal from './components/AdminModal';
import CartDrawer from './components/CartDrawer';
import MobileBottomNav from './components/MobileBottomNav';
import Navbar from './components/Navbar';
import ProductModal from './components/ProductModal';
import { CATEGORIES, PRODUCTS as STATIC_PRODUCTS, formatIDR } from './data/products';
import { fetchProducts, resolveImageUrl } from './lib/api';

const SIZE_CHART = [
  { size: 'S', width: '48 cm', length: '68 cm', sleeve: '21 cm' },
  { size: 'M', width: '51 cm', length: '71 cm', sleeve: '22 cm' },
  { size: 'L', width: '54 cm', length: '74 cm', sleeve: '23 cm' },
  { size: 'XL', width: '57 cm', length: '76 cm', sleeve: '24 cm' },
  { size: 'XXL', width: '60 cm', length: '79 cm', sleeve: '25 cm' },
];

export default function App() {
  const [products, setProducts] = useState(STATIC_PRODUCTS);
  const [backendOnline, setBackendOnline] = useState(false);
  const [adminOpen, setAdminOpen] = useState(() => window.location.hash === '#admin');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [activeProduct, setActiveProduct] = useState(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('top');
  const [toast, setToast] = useState('');

  const loadProducts = useCallback(async () => {
    const { products: fetched, fromBackend } = await fetchProducts();
    setProducts(fetched);
    setBackendOnline(fromBackend);
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem('persevering_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const saveCart = (next) => {
    setCart(next);
    try {
      localStorage.setItem('persevering_cart', JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2200);
  };

  const handleAddToCart = (product, size = 'L', qty = 1) => {
    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.size === size
    );
    let next;
    if (existingIndex > -1) {
      next = cart.map((item, idx) =>
        idx === existingIndex ? { ...item, qty: item.qty + qty } : item
      );
    } else {
      next = [
        ...cart,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          size,
          qty,
        },
      ];
    }
    saveCart(next);
    showToast(`${product.name} (${size}) masuk ke keranjang`);
  };

  const handleUpdateQty = (id, size, newQty) => {
    if (newQty <= 0) {
      handleRemoveItem(id, size);
      return;
    }
    saveCart(
      cart.map((item) =>
        item.id === id && item.size === size ? { ...item, qty: newQty } : item
      )
    );
  };

  const handleRemoveItem = (id, size) => {
    saveCart(cart.filter((item) => !(item.id === id && item.size === size)));
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.color.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  return (
    <div id="top" className="min-h-screen bg-[#0D0D0D] pb-20 text-[#F5F2EB] md:pb-0">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onNavigate={setActiveTab}
      />

      {/* Toast Feedback */}
      {toast && (
        <div className="fixed top-20 right-4 z-50 flex items-center gap-2 rounded-xl border border-[#C8A253]/40 bg-[#171717]/95 px-4 py-3 text-xs font-semibold text-[#F5F2EB] shadow-2xl backdrop-blur-md">
          <Check size={15} className="text-[#C8A253]" />
          <span>{toast}</span>
        </div>
      )}

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 md:grid-cols-12 md:py-16 lg:px-8">
          {/* Copy */}
          <div className="md:col-span-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C8A253]/40 bg-[#C8A253]/10 px-3.5 py-1 text-[11px] font-semibold tracking-[0.2em] text-[#C8A253] uppercase">
              <Flame size={13} />
              Heritage & Streetwear Drop
            </div>

            <h1 className="mt-5 font-display text-5xl leading-[0.95] tracking-wide text-[#F5F2EB] sm:text-6xl lg:text-7xl">
              PROUDLY CRAFTED <br />
              <span className="text-[#C8A253]">TO ENDURE.</span>
            </h1>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F5F2EB]/70 sm:text-base">
              Koleksi resmi <strong className="text-[#F5F2EB]">PERSEVERING</strong> — dibangun di atas
              material katun combed heavyweight, ilustrasi heritage berkarakter, dan siluet modern
              yang tahan lama untuk keseharianmu.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 rounded-xl bg-[#C8A253] px-6 py-3.5 text-xs font-bold tracking-widest text-[#0D0D0D] uppercase transition hover:bg-[#d8b467]"
              >
                Belanja Sekarang
                <ArrowRight size={16} />
              </a>
              <a
                href="#lookbook"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-6 py-3.5 text-xs font-bold tracking-widest text-[#F5F2EB] uppercase transition hover:border-[#C8A253] hover:text-[#C8A253]"
              >
                Lihat Lookbook
              </a>
            </div>

            {/* Quick Metrics */}
            <div className="mt-9 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              <div>
                <p className="font-display text-2xl text-[#C8A253] sm:text-3xl">19+</p>
                <p className="text-[11px] text-[#F5F2EB]/60 uppercase">Desain Original</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[#C8A253] sm:text-3xl">220 GSM</p>
                <p className="text-[11px] text-[#F5F2EB]/60 uppercase">Combed Heavyweight</p>
              </div>
              <div>
                <p className="font-display text-2xl text-[#C8A253] sm:text-3xl">EST. 2012</p>
                <p className="text-[11px] text-[#F5F2EB]/60 uppercase">Endurance Culture</p>
              </div>
            </div>
          </div>

          {/* Hero Visual Collage */}
          <div className="grid grid-cols-2 gap-3 md:col-span-6 lg:gap-4">
            <div className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
              <img
                src="/assets/12_persevering_cream_heritage_tee.jpg"
                alt="Heritage Goods 2012 Cream Tee"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3.5">
                <p className="font-mono-tech text-[10px] text-[#C8A253] uppercase">Heritage Series</p>
                <p className="text-xs font-semibold text-white sm:text-sm">
                  Heritage Goods 2012 Tee
                </p>
              </div>
            </div>

            <div className="group relative mt-6 aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#171717]">
              <img
                src="/assets/17_persevering_motorcycle_tee.jpg"
                alt="Endurance Cafe Racer Motorcycle Tee"
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3.5">
                <p className="font-mono-tech text-[10px] text-[#C8A253] uppercase">Limited Drop</p>
                <p className="text-xs font-semibold text-white sm:text-sm">
                  Cafe Racer Motorcycle Tee
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VALUE PROPS STRIP */}
      <section className="border-b border-white/10 bg-[#121212]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3">
            <Shield size={18} className="shrink-0 text-[#C8A253]" />
            <div>
              <p className="text-xs font-bold text-[#F5F2EB]">Katun Premium</p>
              <p className="text-[11px] text-[#F5F2EB]/55">Combed 20s & 24s adem</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Award size={18} className="shrink-0 text-[#C8A253]" />
            <div>
              <p className="text-xs font-bold text-[#F5F2EB]">Sablon Tahan Cuci</p>
              <p className="text-[11px] text-[#F5F2EB]/55">Plastisol & Discharge</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck size={18} className="shrink-0 text-[#C8A253]" />
            <div>
              <p className="text-xs font-bold text-[#F5F2EB]">Gratis Ongkir</p>
              <p className="text-[11px] text-[#F5F2EB]/55">Min. belanja Rp 350rb</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Ruler size={18} className="shrink-0 text-[#C8A253]" />
            <div>
              <p className="text-xs font-bold text-[#F5F2EB]">Garansi Tukar Size</p>
              <p className="text-[11px] text-[#F5F2EB]/55">Hingga 7 hari setelah terima</p>
            </div>
          </div>
        </div>
      </section>

      {/* CATALOG SECTION */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono-tech text-xs tracking-[0.25em] text-[#C8A253] uppercase">
              Koleksi Lengkap
            </p>
            <h2 className="mt-1 font-display text-4xl tracking-wide text-[#F5F2EB] sm:text-5xl">
              KATALOG PERSEVERING
            </h2>
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <SlidersHorizontal size={15} className="text-[#C8A253]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-white/15 bg-[#161616] px-3.5 py-2 text-xs font-medium text-[#F5F2EB] focus:border-[#C8A253] focus:outline-none"
              aria-label="Urutkan produk"
            >
              <option value="featured">Urutkan: Unggulan</option>
              <option value="price-asc">Harga: Terendah</option>
              <option value="price-desc">Harga: Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills (Scrollable on Mobile) */}
        <div className="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold tracking-wider uppercase transition ${
                  active
                    ? 'border-[#C8A253] bg-[#C8A253] text-[#0D0D0D]'
                    : 'border-white/15 bg-white/5 text-[#F5F2EB]/75 hover:border-white/30 hover:text-white'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid: 2 Columns on Mobile, 3-4 on Desktop */}
        {filteredProducts.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-white/10 bg-white/[0.02] py-16 text-center">
            <p className="font-display text-2xl text-[#F5F2EB]">PRODUK TIDAK DITEMUKAN</p>
            <p className="mt-1 text-xs text-[#F5F2EB]/60">
              Coba ubah kata kunci pencarian atau pilih kategori "All".
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141414] transition hover:border-[#C8A253]/50"
              >
                {/* Image */}
                <div
                  onClick={() => setActiveProduct(product)}
                  className="relative aspect-[4/5] cursor-pointer overflow-hidden bg-[#1B1B1B]"
                >
                  <img
                    src={resolveImageUrl(product.image)}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {product.badge && (
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-[#C8A253] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#0D0D0D] uppercase">
                      {product.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddToCart(product, product.sizes[1] || product.sizes[0], 1);
                    }}
                    className="absolute right-2.5 bottom-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-[#0D0D0D]/85 text-[#F5F2EB] backdrop-blur-md transition hover:bg-[#C8A253] hover:text-[#0D0D0D]"
                    aria-label={`Tambah cepat ${product.name}`}
                    title="Tambah cepat (Size L)"
                  >
                    <Plus size={17} />
                  </button>
                </div>

                {/* Info */}
                <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                  <div>
                    <p className="font-mono-tech text-[10px] tracking-wider text-[#C8A253] uppercase">
                      {product.category}
                    </p>
                    <h3
                      onClick={() => setActiveProduct(product)}
                      className="mt-1 line-clamp-2 cursor-pointer text-xs font-semibold text-[#F5F2EB] transition hover:text-[#C8A253] sm:text-sm"
                    >
                      {product.name}
                    </h3>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#F5F2EB] sm:text-base">
                        {formatIDR(product.price)}
                      </span>
                      {product.originalPrice && (
                        <span className="text-[11px] text-[#F5F2EB]/40 line-through">
                          {formatIDR(product.originalPrice)}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveProduct(product)}
                      className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-semibold text-[#F5F2EB]/85 transition hover:border-[#C8A253] hover:text-[#C8A253]"
                    >
                      Detail
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* LOOKBOOK SECTION */}
      <section id="lookbook" className="border-y border-white/10 bg-[#111111] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono-tech text-xs tracking-[0.25em] text-[#C8A253] uppercase">
                Editorial Showcase
              </p>
              <h2 className="mt-1 font-display text-4xl text-[#F5F2EB] sm:text-5xl">
                LOOKBOOK 2026
              </h2>
            </div>
            <p className="max-w-md text-xs text-[#F5F2EB]/65 sm:text-sm">
              Eksplorasi gaya dari seri Minimalist hingga Heritage Vintage yang dirancang untuk
              tahan lama.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3.5 md:grid-cols-4 md:gap-5">
            {[
              {
                img: '/assets/01_persevering_hoodie.jpg',
                title: 'Boxy Minimalist Hoodie',
                tag: 'Outerwear',
              },
              {
                img: '/assets/19_persevering_charcoal_script_tee.jpg',
                title: 'Charcoal Copper Script',
                tag: 'Acid Wash',
              },
              {
                img: '/assets/02_persevering_jacket.jpg',
                title: 'Split-Zipper Workwear',
                tag: 'Limited',
              },
              {
                img: '/assets/18_persevering_bison_tee.jpg',
                title: 'American Bison Tan',
                tag: 'Graphic',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="group relative aspect-[3/4] overflow-hidden rounded-2xl border border-white/10"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4">
                  <span className="font-mono-tech text-[10px] tracking-widest text-[#C8A253] uppercase">
                    {item.tag}
                  </span>
                  <p className="mt-0.5 text-sm font-bold text-white">{item.title}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HERITAGE / BRAND STORY + SIZE GUIDE */}
      <section id="heritage" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Brand Story */}
          <div className="rounded-3xl border border-white/10 bg-[#141414] p-6 sm:p-9 lg:col-span-6">
            <img
              src="/assets/persevering_logo_S1_gold.svg"
              alt="Persevering S1 Mark"
              className="h-12 w-12 object-contain"
            />
            <p className="mt-5 font-mono-tech text-xs tracking-[0.25em] text-[#C8A253] uppercase">
              Filosofi Brand
            </p>
            <h2 className="mt-1 font-display text-4xl text-[#F5F2EB]">
              ENDURANCE CULTURE & HERITAGE
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#F5F2EB]/75">
              Setiap jahitan dan sapuan tinta pada produk <strong className="text-white">PERSEVERING</strong>{' '}
              membawa pesan ketekunan. Kami memilih katun combed 20s dan 24s terbaik dengan
              konstruksi kerah rib tebal yang tidak mudah melar, dipadukan dengan sablon plastisol
              dan discharge beresolusi tinggi.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['100% Cotton Combed', 'Preshrunk Fabric', 'Custom Woven Label', 'Local Pride'].map(
                (tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-medium text-[#F5F2EB]/80"
                  >
                    {tag}
                  </span>
                )
              )}
            </div>
          </div>

          {/* Size Guide */}
          <div
            id="size-guide"
            className="rounded-3xl border border-white/10 bg-[#141414] p-6 sm:p-9 lg:col-span-6"
          >
            <p className="font-mono-tech text-xs tracking-[0.25em] text-[#C8A253] uppercase">
              Panduan Ukuran
            </p>
            <h2 className="mt-1 font-display text-4xl text-[#F5F2EB]">SIZE GUIDE (CM)</h2>
            <p className="mt-2 text-xs text-[#F5F2EB]/65">
              Toleransi ukuran ±1–2 cm karena proses jahit & enzyme wash.
            </p>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/15 text-[#C8A253] uppercase">
                    <th className="py-2.5 pr-3">Size</th>
                    <th className="py-2.5 px-3">Lebar Dada</th>
                    <th className="py-2.5 px-3">Panjang Badan</th>
                    <th className="py-2.5 pl-3">Lengan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {SIZE_CHART.map((row) => (
                    <tr key={row.size} className="text-[#F5F2EB]/85">
                      <td className="py-2.5 pr-3 font-bold text-white">{row.size}</td>
                      <td className="py-2.5 px-3">{row.width}</td>
                      <td className="py-2.5 px-3">{row.length}</td>
                      <td className="py-2.5 pl-3">{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-[#0A0A0A] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div className="flex items-center gap-3">
            <img
              src="/assets/persevering_logo_S1_white.svg"
              alt="Persevering"
              className="h-7 w-7 object-contain opacity-90"
            />
            <div>
              <p className="font-display text-xl tracking-widest text-[#F5F2EB]">PERSEVERING</p>
              <p className="text-[11px] text-[#F5F2EB]/50">
                Proudly Crafted to Endure • Est. 2012
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#F5F2EB]/65 transition hover:border-[#C8A253] hover:text-[#C8A253]"
            >
              <Lock size={12} />
              Admin Produk
            </button>
            <p className="text-xs text-[#F5F2EB]/45">
              © {new Date().getFullYear()} PERSEVERING Goods. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      {/* MOBILE BOTTOM NAVIGATION */}
      <MobileBottomNav
        activeTab={activeTab}
        cartCount={cartCount}
        onSelectTab={setActiveTab}
        onOpenCart={() => setCartOpen(true)}
      />

      {/* PRODUCT DETAIL MODAL */}
      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* CART DRAWER */}
      <CartDrawer
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveItem}
        onClearCart={() => saveCart([])}
      />

      {/* ADMIN MODAL */}
      <AdminModal
        isOpen={adminOpen}
        onClose={() => setAdminOpen(false)}
        products={products}
        backendOnline={backendOnline}
        onRefresh={loadProducts}
      />
    </div>
  );
}
