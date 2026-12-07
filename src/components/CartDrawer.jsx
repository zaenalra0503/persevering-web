import { X, Trash2, ShoppingBag, MessageCircle, Tag, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { formatIDR } from '../data/products';
import { resolveImageUrl } from '../lib/api';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemove,
  onClearCart,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal >= 350000 || subtotal === 0 ? 0 : 20000;
  const total = subtotal - discount + shipping;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'ENDURE10') {
      setPromoApplied(true);
    }
  };

  const handleWhatsAppCheckout = () => {
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name} (Size ${item.size}) x${item.qty} = ${formatIDR(
            item.price * item.qty
          )}`
      )
      .join('%0A');

    const msg = `Halo *PERSEVERING Goods*, saya ingin pesan:%0A%0A${itemLines}%0A%0A${
      promoApplied ? `Diskon (ENDURE10): -${formatIDR(discount)}%0A` : ''
    }Ongkir: ${shipping === 0 ? 'GRATIS' : formatIDR(shipping)}%0A*Total: ${formatIDR(
      total
    )}*%0A%0ANama: ${customerName || '-'}%0AAlamat: ${customerAddress || '-'}`;

    window.open(`https://wa.me/6281234567890?text=${msg}`, '_blank', 'noopener,noreferrer');
    setOrderPlaced(true);
    setTimeout(() => {
      setOrderPlaced(false);
      onClearCart();
      onClose();
    }, 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#121212]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag size={20} className="text-[#C8A253]" />
            <h2 className="font-display text-2xl tracking-wider text-[#F5F2EB]">
              KERANJANG BELANJA
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-[#F5F2EB]/60 hover:bg-white/10 hover:text-white"
            aria-label="Tutup Keranjang"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {orderPlaced ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <CheckCircle2 size={54} className="text-emerald-400" />
              <h3 className="mt-4 font-display text-3xl text-[#F5F2EB]">
                PESANAN DIALIHKAN KE WHATSAPP
              </h3>
              <p className="mt-2 text-sm text-[#F5F2EB]/65">
                Terima kasih telah mendukung karya lokal PERSEVERING.
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/5">
                <ShoppingBag size={28} className="text-[#C8A253]/70" />
              </div>
              <p className="mt-4 font-display text-2xl text-[#F5F2EB]">
                KERANJANG MASIH KOSONG
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#F5F2EB]/55">
                Pilih kaos favoritmu dari koleksi Heritage, Graphic Tees, atau Outerwear.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3"
                >
                  <img
                    src={resolveImageUrl(item.image)}
                    alt={item.name}
                    className="h-20 w-16 shrink-0 rounded-lg object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold text-[#F5F2EB]">{item.name}</h4>
                        <p className="mt-0.5 font-mono-tech text-[11px] text-[#C8A253]">
                          Size: {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.id, item.size)}
                        className="text-[#F5F2EB]/40 hover:text-red-400"
                        aria-label="Hapus item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-white/15 bg-black/30">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.size, item.qty - 1)}
                          className="px-2.5 py-1 text-xs font-bold hover:text-[#C8A253]"
                        >
                          −
                        </button>
                        <span className="px-2 text-xs font-semibold">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, item.size, item.qty + 1)}
                          className="px-2.5 py-1 text-xs font-bold hover:text-[#C8A253]"
                        >
                          +
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#F5F2EB]">
                        {formatIDR(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="flex gap-2 pt-2">
                <div className="relative flex-1">
                  <Tag
                    size={14}
                    className="absolute top-1/2 left-3 -translate-y-1/2 text-[#C8A253]"
                  />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Kode promo (coba: ENDURE10)"
                    className="w-full rounded-xl border border-white/15 bg-white/5 py-2.5 pr-3 pl-9 text-xs text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:border-[#C8A253] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl border border-[#C8A253]/50 px-4 text-xs font-bold text-[#C8A253] uppercase hover:bg-[#C8A253] hover:text-[#0D0D0D]"
                >
                  Pakai
                </button>
              </form>

              {/* Quick Customer Info */}
              <div className="space-y-2.5 border-t border-white/10 pt-3">
                <p className="text-[11px] font-semibold tracking-wider text-[#F5F2EB]/60 uppercase">
                  Data Pengiriman (Opsional untuk WA)
                </p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:border-[#C8A253] focus:outline-none"
                />
                <input
                  type="text"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  placeholder="Kota / Alamat Pengiriman"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2.5 text-xs text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:border-[#C8A253] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 && !orderPlaced && (
          <div className="border-t border-white/10 bg-[#171717] px-5 py-4">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#F5F2EB]/70">
                <span>Subtotal</span>
                <span>{formatIDR(subtotal)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-400">
                  <span>Diskon ENDURE10 (10%)</span>
                  <span>−{formatIDR(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#F5F2EB]/70">
                <span>Ongkos Kirim</span>
                <span>{shipping === 0 ? 'GRATIS' : formatIDR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold text-[#F5F2EB]">
                <span>Total</span>
                <span className="text-[#C8A253]">{formatIDR(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleWhatsAppCheckout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C8A253] py-3.5 text-xs font-bold tracking-widest text-[#0D0D0D] uppercase transition hover:bg-[#d8b467]"
            >
              <MessageCircle size={17} />
              Checkout via WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
