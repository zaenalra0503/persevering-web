import { X, Check, ShieldCheck, Layers, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { formatIDR } from '../data/products';
import { resolveImageUrl } from '../lib/api';

export default function ProductModal({ product, onClose, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[1] || product?.sizes?.[0] || 'L');
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedSize, qty);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl border border-white/15 bg-[#141414] sm:max-w-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur-md transition hover:bg-[#C8A253] hover:text-black"
          aria-label="Tutup Detail"
        >
          <X size={18} />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Product Image */}
          <div className="relative aspect-[4/5] bg-[#1B1B1B] md:aspect-auto">
            <img
              src={resolveImageUrl(product.image)}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {product.badge && (
              <span className="absolute top-4 left-4 rounded-full bg-[#C8A253] px-3 py-1 text-[11px] font-bold tracking-wider text-[#0D0D0D] uppercase">
                {product.badge}
              </span>
            )}
          </div>

          {/* Product Details */}
          <div className="flex flex-col justify-between p-5 sm:p-7">
            <div>
              <p className="font-mono-tech text-[11px] tracking-[0.2em] text-[#C8A253] uppercase">
                {product.category}
              </p>
              <h3 className="mt-1.5 font-display text-3xl leading-none text-[#F5F2EB]">
                {product.name}
              </h3>

              <div className="mt-3 flex items-baseline gap-3">
                <span className="text-xl font-bold text-[#F5F2EB]">
                  {formatIDR(product.price)}
                </span>
                {product.originalPrice && (
                  <span className="text-sm text-[#F5F2EB]/40 line-through">
                    {formatIDR(product.originalPrice)}
                  </span>
                )}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#F5F2EB]/75">
                {product.description}
              </p>

              {/* Specs */}
              <div className="mt-5 space-y-2 rounded-xl border border-white/10 bg-white/[0.03] p-3.5 text-xs text-[#F5F2EB]/80">
                <div className="flex items-center gap-2.5">
                  <Layers size={15} className="shrink-0 text-[#C8A253]" />
                  <span>
                    <strong className="text-white">Bahan:</strong> {product.fabric}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Sparkles size={15} className="shrink-0 text-[#C8A253]" />
                  <span>
                    <strong className="text-white">Sablon:</strong> {product.print}
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={15} className="shrink-0 text-[#C8A253]" />
                  <span>
                    <strong className="text-white">Warna:</strong> {product.color}
                  </span>
                </div>
              </div>

              {/* Size Selector */}
              <div className="mt-5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold tracking-wider text-[#F5F2EB]/90 uppercase">
                    Pilih Ukuran
                  </span>
                  <span className="text-[#C8A253]">Regular / Boxy Fit</span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[46px] rounded-lg border px-3 py-2 text-xs font-bold transition ${
                        selectedSize === size
                          ? 'border-[#C8A253] bg-[#C8A253] text-[#0D0D0D]'
                          : 'border-white/15 bg-white/5 text-[#F5F2EB] hover:border-white/40'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quantity + CTA */}
            <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
              <div className="flex items-center rounded-xl border border-white/15 bg-white/5">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold text-[#F5F2EB] hover:text-[#C8A253]"
                >
                  −
                </button>
                <span className="min-w-[28px] text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="px-3.5 py-2.5 text-sm font-bold text-[#F5F2EB] hover:text-[#C8A253]"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold tracking-widest uppercase transition ${
                  added
                    ? 'bg-emerald-500 text-black'
                    : 'bg-[#C8A253] text-[#0D0D0D] hover:bg-[#d8b467]'
                }`}
              >
                {added ? (
                  <>
                    <Check size={16} /> Ditambahkan!
                  </>
                ) : (
                  <>Tambah ke Keranjang • {formatIDR(product.price * qty)}</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
