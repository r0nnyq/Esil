import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/restaurantData';

interface HeaderProps {
  cartCount: number;
  historyCount: number;
  onOpenCart: () => void;
  onOpenHistory: () => void;
}

const NAV_ITEMS = [
  { label: 'Меню', href: '#menu' },
  { label: 'Бронь стола', href: '#booking' },
  { label: 'Доставка', href: '#delivery' },
  { label: 'О ресторане', href: '#about' },
];

export function Header({
  cartCount,
  historyCount,
  onOpenCart,
  onOpenHistory,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        solid
          ? 'bg-[#0C0D0F]/88 backdrop-blur-xl border-b border-white/10'
          : 'bg-gradient-to-b from-[#0C0D0F]/72 via-[#0C0D0F]/28 to-transparent'
      }`}
    >
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-element brand wordmark */}
        <a
          href="#top"
          onClick={() => setMobileOpen(false)}
          className="font-serif text-[27px] font-medium tracking-[0.18em] leading-none text-[#F4F1EC] whitespace-nowrap shrink-0"
        >
          {RESTAURANT_INFO.brand}
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Основная навигация"
          className="hidden md:flex items-center gap-8 text-[14px] tracking-[0.015em]"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap shrink-0 py-1.5 text-[#F4F1EC]/80 hover:text-[#F4F1EC] border-b border-transparent hover:border-[#C8A97E] transition-colors duration-150"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenHistory}
            className="whitespace-nowrap shrink-0 py-1.5 text-[#F4F1EC]/80 hover:text-[#F4F1EC] border-b border-transparent hover:border-[#C8A97E] transition-colors duration-150 tabular-nums"
          >
            {historyCount > 0 ? `Заказы · ${historyCount}` : 'Заказы'}
          </button>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="min-h-[40px] px-5 py-2 text-[13px] font-semibold rounded-md bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums"
          >
            {cartCount > 0 ? `Корзина · ${cartCount}` : 'Корзина'}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
            className="md:hidden w-11 h-11 inline-flex items-center justify-center rounded-md text-[#F4F1EC] hover:bg-white/10 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileOpen && (
        <nav
          aria-label="Мобильная навигация"
          className="md:hidden bg-[#0F1013]/98 backdrop-blur-xl border-t border-white/10 px-5 py-4"
        >
          <div className="flex flex-col divide-y divide-white/[0.08]">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="py-3.5 text-[15px] text-[#F4F1EC]/90 hover:text-[#C8A97E] transition-colors"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenHistory();
              }}
              className="py-3.5 text-left text-[15px] text-[#F4F1EC]/90 hover:text-[#C8A97E] transition-colors tabular-nums"
            >
              {historyCount > 0 ? `Мои заказы и брони · ${historyCount}` : 'Мои заказы и брони'}
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
