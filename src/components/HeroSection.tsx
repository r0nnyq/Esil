import { useState, type FormEvent } from 'react';
import { ArrowDownRight, Calendar, Clock, Users } from 'lucide-react';
import { motion } from 'motion/react';
import {
  BOOKING_TIME_SLOTS,
  HERO_IMAGE,
  RESTAURANT_INFO,
  getMaxBookingDateIso,
  getTodayIso,
} from '../data/restaurantData';
import { ReservationDraft } from '../types/restaurant';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  initialDraft: ReservationDraft;
  onQuickSearch: (draft: ReservationDraft) => void;
}

const GUEST_OPTIONS = [1, 2, 3, 4, 5, 6, 8, 10];

export function HeroSection({ initialDraft, onQuickSearch }: HeroSectionProps) {
  const [date, setDate] = useState(initialDraft.date);
  const [time, setTime] = useState(initialDraft.time);
  const [guests, setGuests] = useState(initialDraft.guests);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onQuickSearch({ date, time, guests });
  };

  return (
    <section id="top" className="relative bg-[#0C0D0F]">
      <div className="relative min-h-[82vh] sm:min-h-[88vh] max-h-[880px] w-full flex flex-col justify-end overflow-hidden">
        <div className="absolute inset-0">
          <ResilientImage
            src={HERO_IMAGE.src}
            alt={HERO_IMAGE.alt}
            fallbackTitle="ESIL · Астана"
            priority
            className="w-full h-full object-cover object-center scale-[1.01]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0C0D0F] via-[#0C0D0F]/38 to-[#0C0D0F]/30"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0C0D0F]/78 via-[#0C0D0F]/26 to-transparent"
          />
        </div>

        <div className="relative z-10 w-full max-w-[1260px] mx-auto px-5 sm:px-8 pt-28 pb-12 sm:pb-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl"
          >
            <p className="text-[13px] text-[#E6DDD0]/88 tracking-[0.02em] mb-4 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>{RESTAURANT_INFO.city}</span>
              <span aria-hidden="true" className="text-[#C8A97E]/70">
                ·
              </span>
              <span>{RESTAURANT_INFO.address}</span>
              <span aria-hidden="true" className="text-[#C8A97E]/70">
                ·
              </span>
              <span className="tabular-nums">{RESTAURANT_INFO.hours}</span>
            </p>

            <h1
              className="font-serif font-normal text-[#F4F1EC] leading-[1.01] tracking-[-0.012em] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.8rem, 5.8vw, 5.1rem)' }}
            >
              Современная кухня{' '}
              <span className="italic text-[#E4CFAF]">степи и огня</span>
            </h1>

            <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.7] text-[#E4E0D8]/85 max-w-[52ch] tracking-[0.01em]">
              Авторские блюда из фермерских продуктов Казахстана с панорамным видом на вечернюю
              набережную Есиль и доставкой по всему городу.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-7">
              <a
                href="#booking"
                className="min-h-[48px] inline-flex items-center justify-center px-8 py-3 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[14px] font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Забронировать стол
              </a>
              <a
                href="#menu"
                className="min-h-[44px] inline-flex items-center gap-1.5 text-[14px] font-medium text-[#F4F1EC] border-b border-[#F4F1EC]/40 hover:border-[#C8A97E] hover:text-[#E4CFAF] py-2 transition-colors duration-150 whitespace-nowrap shrink-0 tracking-[0.015em]"
              >
                <span>Меню и доставка</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Seamless full-width floating smoked-glass quick reservation bar */}
      <div className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8 -mt-2 sm:-mt-5 pb-4">
        <form
          onSubmit={handleSubmit}
          aria-label="Быстрый подбор свободного стола"
          className="bg-[#141518]/92 backdrop-blur-xl border border-white/12 rounded-xl shadow-[0_24px_60px_-20px_rgba(0,0,0,0.75)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-white/10 overflow-hidden"
        >
          <label className="flex flex-col px-6 py-4 hover:bg-white/[0.03] transition-colors">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#9A958C] mb-1">
              <Calendar className="w-3.5 h-3.5 text-[#C8A97E]" aria-hidden="true" />
              <span>Дата визита</span>
            </span>
            <input
              type="date"
              value={date}
              min={getTodayIso()}
              max={getMaxBookingDateIso()}
              onChange={(event) => setDate(event.target.value)}
              className="bg-transparent text-[15px] font-medium text-[#F4F1EC] tabular-nums focus:outline-none"
            />
          </label>

          <label className="flex flex-col px-6 py-4 hover:bg-white/[0.03] transition-colors">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#9A958C] mb-1">
              <Clock className="w-3.5 h-3.5 text-[#C8A97E]" aria-hidden="true" />
              <span>Время посадки</span>
            </span>
            <select
              value={time}
              onChange={(event) => setTime(event.target.value)}
              className="bg-transparent text-[15px] font-medium text-[#F4F1EC] tabular-nums focus:outline-none [&>option]:bg-[#141518] [&>option]:text-[#F4F1EC]"
            >
              {BOOKING_TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col px-6 py-4 hover:bg-white/[0.03] transition-colors sm:border-t lg:border-t-0 border-white/10">
            <span className="inline-flex items-center gap-1.5 text-[12px] text-[#9A958C] mb-1">
              <Users className="w-3.5 h-3.5 text-[#C8A97E]" aria-hidden="true" />
              <span>Гости</span>
            </span>
            <select
              value={guests}
              onChange={(event) => setGuests(Number(event.target.value))}
              className="bg-transparent text-[15px] font-medium text-[#F4F1EC] tabular-nums focus:outline-none [&>option]:bg-[#141518] [&>option]:text-[#F4F1EC]"
            >
              {GUEST_OPTIONS.map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? 'гость' : count < 5 ? 'гостя' : 'гостей'}
                </option>
              ))}
            </select>
          </label>

          <div className="px-5 py-3.5 flex items-center sm:border-t lg:border-t-0 border-white/10">
            <button
              type="submit"
              className="w-full min-h-[46px] px-6 py-2.5 bg-[#F4F1EC] hover:bg-[#C8A97E] text-[#0C0D0F] text-[14px] font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap"
            >
              Подобрать стол
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
