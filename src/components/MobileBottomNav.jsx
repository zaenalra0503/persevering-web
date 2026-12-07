import { Home, LayoutGrid, Sparkles, ShoppingBag } from 'lucide-react';

export default function MobileBottomNav({ activeTab, cartCount, onSelectTab, onOpenCart }) {
  const tabs = [
    { id: 'top', label: 'Home', icon: Home, href: '#top' },
    { id: 'catalog', label: 'Katalog', icon: LayoutGrid, href: '#catalog' },
    { id: 'lookbook', label: 'Lookbook', icon: Sparkles, href: '#lookbook' },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0D0D0D]/95 backdrop-blur-xl md:hidden"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="grid grid-cols-4 items-center">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <a
              key={tab.id}
              href={tab.href}
              onClick={() => onSelectTab(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition ${
                isActive ? 'text-[#C8A253]' : 'text-[#F5F2EB]/60 hover:text-[#F5F2EB]'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.2 : 1.7} />
              <span>{tab.label}</span>
            </a>
          );
        })}

        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium text-[#F5F2EB]/80 transition hover:text-[#C8A253]"
        >
          <div className="relative">
            <ShoppingBag size={20} strokeWidth={1.8} />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C8A253] px-1 text-[10px] font-bold text-[#0D0D0D]">
                {cartCount}
              </span>
            )}
          </div>
          <span>Keranjang</span>
        </button>
      </div>
    </nav>
  );
}
