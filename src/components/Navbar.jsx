import { Search, ShoppingBag, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Navbar({
  cartCount,
  onOpenCart,
  searchQuery,
  onSearchChange,
  onNavigate,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const navLinks = [
    { label: 'Katalog', href: '#catalog' },
    { label: 'Lookbook', href: '#lookbook' },
    { label: 'Tentang Kami', href: '#heritage' },
    { label: 'Size Guide', href: '#size-guide' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0D0D0D]/85 backdrop-blur-xl">
      {/* Top Announcement Strip */}
      <div className="bg-[#C8A253] px-4 py-1.5 text-center text-[11px] font-semibold tracking-wider text-[#0D0D0D] uppercase">
        Gratis Ongkir Seluruh Indonesia Min. Rp 350.000 • Kode Promo:{' '}
        <span className="font-mono-tech underline">ENDURE10</span> (Diskon 10%)
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Left: Mobile Menu Button + Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="rounded-lg p-1.5 text-[#F5F2EB]/80 hover:bg-white/10 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <a
            href="#top"
            onClick={() => onNavigate?.('top')}
            className="flex items-center gap-2.5"
          >
            <img
              src="/assets/persevering_logo_S1_gold.svg"
              alt="Persevering Logo"
              className="h-8 w-8 object-contain"
            />
            <div className="flex flex-col leading-none">
              <span className="font-display text-2xl tracking-[0.12em] text-[#F5F2EB]">
                PERSEVERING
              </span>
              <span className="font-mono-tech text-[9px] tracking-[0.25em] text-[#C8A253] uppercase">
                Est. 2012 • Goods
              </span>
            </div>
          </a>
        </div>

        {/* Center: Desktop Nav Links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-xs font-semibold tracking-[0.15em] text-[#F5F2EB]/80 uppercase transition hover:text-[#C8A253]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Search & Cart */}
        <div className="flex items-center gap-2 sm:gap-3">
          {searchOpen ? (
            <div className="flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
              <Search size={15} className="mr-2 text-[#C8A253]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari kaos, hoodie..."
                className="w-32 bg-transparent text-xs text-[#F5F2EB] placeholder-[#F5F2EB]/40 focus:outline-none sm:w-48"
                autoFocus
              />
              <button
                type="button"
                onClick={() => {
                  onSearchChange('');
                  setSearchOpen(false);
                }}
                className="ml-1 text-[#F5F2EB]/50 hover:text-white"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="rounded-full p-2 text-[#F5F2EB]/80 transition hover:bg-white/10 hover:text-[#C8A253]"
              aria-label="Cari Produk"
            >
              <Search size={20} />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold tracking-wider text-[#F5F2EB] uppercase transition hover:border-[#C8A253] hover:text-[#C8A253]"
          >
            <ShoppingBag size={17} />
            <span className="hidden sm:inline">Keranjang</span>
            {cartCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C8A253] px-1.5 text-[11px] font-bold text-[#0D0D0D]">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#141414] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-semibold tracking-wider text-[#F5F2EB]/90 uppercase hover:bg-white/5 hover:text-[#C8A253]"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
