import { RESTAURANT_INFO } from '../data/restaurantData';

interface FooterProps {
  onOpenCart: () => void;
  onOpenHistory: () => void;
}

export function Footer({ onOpenCart, onOpenHistory }: FooterProps) {
  return (
    <footer className="bg-[#090A0C] border-t border-white/[0.08] text-[#F4F1EC]/85">
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          <div>
            <a
              href="#top"
              className="font-serif text-[30px] font-medium tracking-[0.18em] text-[#F4F1EC]"
            >
              {RESTAURANT_INFO.brand}
            </a>
            <p className="mt-3.5 text-[14px] leading-[1.68] text-[#8C8880] max-w-[28ch]">
              Ресторан современной кочевой и авторской кухни на набережной левого берега Астаны.
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-medium text-[#E4CFAF] mb-3.5">Адрес и часы работы</h3>
            <p className="text-[14px] leading-[1.75] text-[#A9A59D]">
              {RESTAURANT_INFO.city}, {RESTAURANT_INFO.postalCode}
              <br />
              {RESTAURANT_INFO.address}
              <br />
              {RESTAURANT_INFO.hours}
              <br />
              {RESTAURANT_INFO.deliveryHours}
            </p>
          </div>

          <div>
            <h3 className="text-[13px] font-medium text-[#E4CFAF] mb-3.5">Навигация</h3>
            <ul className="space-y-2.5 text-[14px] text-[#A9A59D]">
              <li>
                <a href="#menu" className="hover:text-[#F4F1EC] transition-colors">
                  Меню
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-[#F4F1EC] transition-colors">
                  Бронирование стола
                </a>
              </li>
              <li>
                <a href="#delivery" className="hover:text-[#F4F1EC] transition-colors">
                  Доставка по Астане
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#F4F1EC] transition-colors"
                >
                  Корзина
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="hover:text-[#F4F1EC] transition-colors"
                >
                  Мои заказы и брони
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-[13px] font-medium text-[#E4CFAF] mb-3.5">Контакты</h3>
            <ul className="space-y-2.5 text-[14px] text-[#A9A59D] tabular-nums">
              <li>
                <a href="tel:+77172584210" className="hover:text-[#F4F1EC] transition-colors">
                  {RESTAURANT_INFO.phone}
                </a>
              </li>
              <li>
                <a href="tel:+77015842100" className="hover:text-[#F4F1EC] transition-colors">
                  {RESTAURANT_INFO.mobile}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${RESTAURANT_INFO.email}`}
                  className="hover:text-[#F4F1EC] transition-colors"
                >
                  {RESTAURANT_INFO.email}
                </a>
              </li>
              <li className="text-[#78746D] text-[13px] pt-1">
                Гостевая парковка у главного входа
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/[0.08] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[12px] text-[#78746D]">
          <span>
            © 2026 {RESTAURANT_INFO.brand}, {RESTAURANT_INFO.city}
          </span>
          <span>Бронирования и заказы сохраняются локально в браузере</span>
        </div>
      </div>
    </footer>
  );
}
