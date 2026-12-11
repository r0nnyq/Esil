import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ABOUT_HEARTH_IMAGE,
  DELIVERY_ZONES,
  GUEST_REVIEWS,
  RESTAURANT_INFO,
  formatTenge,
} from '../data/restaurantData';
import { DeliveryZone, FulfillmentMode } from '../types/restaurant';
import { ResilientImage } from './ResilientImage';

interface DeliveryStorySectionProps {
  selectedZoneId: string;
  cartCount: number;
  onChooseZone: (zone: DeliveryZone) => void;
}

export function DeliveryStorySection({
  selectedZoneId,
  cartCount,
  onChooseZone,
}: DeliveryStorySectionProps) {
  return (
    <>
      {/* Astana delivery schedule */}
      <section id="delivery" className="py-24 sm:py-32 scroll-mt-16">
        <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-4">
              <p className="text-[13px] text-[#C8A97E] tracking-[0.02em] mb-2.5">
                Курьерская служба · {RESTAURANT_INFO.city}
              </p>
              <h2
                className="font-serif font-normal text-[#F4F1EC] leading-[1.06] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.2rem)' }}
              >
                Доставка <span className="italic text-[#E4CFAF]">по городу</span>
              </h2>
              <p className="mt-4 text-[15px] leading-[1.72] text-[#A9A59D]">
                Привозим блюда собственной командой в герметичных термобоксах. Бульоны и соусы
                подаём отдельно, чтобы ужин дома сохранил ресторанную температуру и текстуру.
              </p>
              <p className="mt-5 pt-5 border-t border-white/10 text-[13px] text-[#8C8880] leading-relaxed">
                Ежедневно с 12:00 до 23:15. Промокоды для корзины:{' '}
                <span className="text-[#E4CFAF] font-medium">ESIL10</span> (−10%) и{' '}
                <span className="text-[#E4CFAF] font-medium">ASTANA</span> (бесплатная доставка).
              </p>
            </div>

            <div className="lg:col-span-8 bg-[#141518] border border-white/10 rounded-xl overflow-hidden">
              <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-4 border-b border-white/10 text-[12px] text-[#8C8880]">
                <span className="col-span-5">Район</span>
                <span className="col-span-2">Время</span>
                <span className="col-span-3">Стоимость</span>
                <span className="col-span-2 text-right">Выбор</span>
              </div>

              <div className="divide-y divide-white/[0.08]">
                {DELIVERY_ZONES.map((zone) => {
                  const isSelected = selectedZoneId === zone.id;
                  const isPickup = zone.mode === FulfillmentMode.PICKUP;
                  return (
                    <div
                      key={zone.id}
                      className={`px-6 py-5 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center transition-colors ${
                        isSelected ? 'bg-[#231F19]/65' : 'hover:bg-white/[0.025]'
                      }`}
                    >
                      <div className="sm:col-span-5">
                        <p className="text-[15px] font-medium text-[#F4F1EC]">{zone.name}</p>
                        <p className="mt-0.5 text-[13px] text-[#8C8880]">{zone.areaNote}</p>
                      </div>

                      <div className="sm:col-span-2 text-[14px] text-[#E4E0D8] tabular-nums">
                        {zone.etaLabel}
                      </div>

                      <div className="sm:col-span-3 text-[14px] tabular-nums">
                        {isPickup ? (
                          <span className="text-[#C8A97E] font-medium">Бесплатно · −10%</span>
                        ) : (
                          <div>
                            <span className="text-[#F4F1EC] font-medium">
                              {formatTenge(zone.fee)}
                            </span>
                            <span className="block text-[12px] text-[#8C8880]">
                              Бесплатно от {formatTenge(zone.freeFrom)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="sm:col-span-2 sm:text-right pt-1 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => onChooseZone(zone)}
                          className={`min-h-[38px] inline-flex items-center gap-1 px-3.5 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#C8A97E] text-[#0C0D0F] hover:bg-[#D8BC95]'
                              : 'text-[#F4F1EC] border border-white/15 hover:border-[#C8A97E]'
                          }`}
                        >
                          <span>
                            {cartCount > 0 ? 'Оформить' : isSelected ? 'Выбрано' : 'Выбрать'}
                          </span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About ESIL editorial split with open hearth photography */}
      <section
        id="about"
        className="py-24 sm:py-32 bg-[#111215] border-t border-white/[0.08] scroll-mt-16"
      >
        <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 rounded-xl overflow-hidden border border-white/10 bg-[#181A1F] min-h-[300px]"
            >
              <ResilientImage
                src={ABOUT_HEARTH_IMAGE.src}
                alt={ABOUT_HEARTH_IMAGE.alt}
                fallbackTitle="Открытый очаг ESIL"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-[13px] text-[#C8A97E] tracking-[0.02em] mb-3">
                О ресторане · {RESTAURANT_INFO.district}
              </p>
              <h2
                className="font-serif font-normal text-[#F4F1EC] leading-[1.06] [text-wrap:balance]"
                style={{ fontSize: 'clamp(2.2rem, 3.6vw, 3.3rem)' }}
              >
                Архитектура камня и{' '}
                <span className="italic text-[#E4CFAF]">честный вкус продукта</span>
              </h2>
              <div className="mt-6 space-y-4 text-[15px] leading-[1.75] text-[#A9A59D] max-w-[58ch]">
                <p>
                  {RESTAURANT_INFO.brand} — ресторан современной казахстанской и авторской кухни на
                  левом берегу Астаны. В основе меню шефа {RESTAURANT_INFO.chef} — уважение к
                  степным традициям и точная работа с берёзовым огнём: 12-часовое томление мяса,
                  домашнее тесто, сезонные сыры небольших хозяйств и локальные травы.
                </p>
                <p>
                  Тёмный базальт, матовая латунь и копчёный дуб создают спокойный вечерний ритм с
                  панорамным видом на реку Есиль — одинаково уместный для делового ужина, встречи
                  вдвоём или камерного праздника.
                </p>
              </div>

              <div className="mt-10 pt-8 border-t border-white/10 grid grid-cols-3 gap-6">
                <div>
                  <p className="font-serif text-[34px] sm:text-[40px] leading-none text-[#E4CFAF] tabular-nums">
                    84
                  </p>
                  <p className="mt-2 text-[12px] sm:text-[13px] text-[#8C8880] leading-snug">
                    места в четырёх зонах зала
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[34px] sm:text-[40px] leading-none text-[#E4CFAF] tabular-nums">
                    21 день
                  </p>
                  <p className="mt-2 text-[12px] sm:text-[13px] text-[#8C8880] leading-snug">
                    вызревание костанайского рибая
                  </p>
                </div>
                <div>
                  <p className="font-serif text-[34px] sm:text-[40px] leading-none text-[#E4CFAF] tabular-nums">
                    40 мин
                  </p>
                  <p className="mt-2 text-[12px] sm:text-[13px] text-[#8C8880] leading-snug">
                    доставка по левому берегу
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Attributable guest quotes */}
          <div className="mt-20 pt-14 border-t border-white/10 grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
            {GUEST_REVIEWS.map((review) => (
              <figure key={review.id}>
                <blockquote className="font-serif italic text-[23px] sm:text-[26px] leading-[1.38] text-[#F4F1EC]/94">
                  {review.quote}
                </blockquote>
                <figcaption className="mt-4 text-[13px] text-[#8C8880]">
                  <span className="text-[#E4CFAF] font-medium">{review.author}</span>
                  <span aria-hidden="true" className="mx-2 text-white/25">
                    ·
                  </span>
                  <span>{review.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
