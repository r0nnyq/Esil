import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Calendar, Check, Copy, Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOOKING_TIME_SLOTS,
  DINING_TABLES,
  HALL_ZONES,
  RESTAURANT_INFO,
  formatDateRu,
  formatKzPhone,
  generateCode,
  getMaxBookingDateIso,
  getTodayIso,
  getUpcomingDates,
  isTableInitiallyBooked,
  isValidKzPhone,
} from '../data/restaurantData';
import { DiningTable, HallZoneId, Reservation, ReservationDraft } from '../types/restaurant';

interface BookingSectionProps {
  draftSignal: { draft: ReservationDraft; seq: number };
  reservations: Reservation[];
  onCreateReservation: (reservation: Reservation) => void;
  onOpenHistory: () => void;
}

const ZONE_KEYS: Array<'all' | HallZoneId> = [
  'all',
  HallZoneId.PANORAMA,
  HallZoneId.MAIN,
  HallZoneId.HEARTH,
  HallZoneId.PRIVATE,
];

const OCCASION_CHOICES = [
  { id: 'dinner', label: 'Ужин' },
  { id: 'business', label: 'Деловая встреча' },
  { id: 'birthday', label: 'День рождения' },
  { id: 'romance', label: 'Свидание' },
];

function guestWord(n: number): string {
  if (n === 1) return 'гость';
  if (n >= 2 && n <= 4) return 'гостя';
  return 'гостей';
}

function padTable(num: number): string {
  return String(num).padStart(2, '0');
}

function SculptedChairs({
  table,
  highlighted,
  muted,
}: {
  table: DiningTable;
  highlighted: boolean;
  muted: boolean;
}) {
  const cx = table.x + table.width / 2;
  const cy = table.y + table.height / 2;
  const stroke = highlighted ? '#C8A97E' : muted ? '#2F3239' : '#5A5F69';
  const fill = highlighted ? 'rgba(200,169,126,0.22)' : 'rgba(244,241,236,0.04)';

  if (table.shape === 'round') {
    return (
      <g aria-hidden="true" stroke={stroke} fill={fill} strokeWidth="1.2">
        <rect x={table.x - 10} y={cy - 11} width="5.5" height="22" rx="2.75" />
        <rect x={table.x + table.width + 4.5} y={cy - 11} width="5.5" height="22" rx="2.75" />
      </g>
    );
  }

  const perSide = Math.max(2, Math.floor(table.seats / 2));
  const spacing = table.width / (perSide + 1);
  const chairs = [];
  for (let i = 1; i <= perSide; i += 1) {
    const px = table.x + spacing * i;
    chairs.push(
      <rect key={`t-${i}`} x={px - 8.5} y={table.y - 9.5} width="17" height="5.2" rx="2.6" />,
      <rect
        key={`b-${i}`}
        x={px - 8.5}
        y={table.y + table.height + 4.3}
        width="17"
        height="5.2"
        rx="2.6"
      />,
    );
  }

  return (
    <g aria-hidden="true" stroke={stroke} fill={fill} strokeWidth="1.2">
      {chairs}
    </g>
  );
}

export function BookingSection({
  draftSignal,
  reservations,
  onCreateReservation,
  onOpenHistory,
}: BookingSectionProps) {
  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const customDateInputRef = useRef<HTMLInputElement | null>(null);

  const [date, setDate] = useState(draftSignal.draft.date);
  const [time, setTime] = useState(draftSignal.draft.time);
  const [guests, setGuests] = useState(draftSignal.draft.guests);
  const [zoneFilter, setZoneFilter] = useState<'all' | HallZoneId>('all');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [hoveredTableId, setHoveredTableId] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [occasion, setOccasion] = useState(OCCASION_CHOICES[0].label);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ table?: string; name?: string; phone?: string }>({});
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (draftSignal.seq > 0) {
      setDate(draftSignal.draft.date);
      setTime(draftSignal.draft.time);
      setGuests(draftSignal.draft.guests);
      setConfirmed(null);
      setErrors({});
    }
  }, [draftSignal]);

  const userBookedTableIds = useMemo(() => {
    return new Set(
      reservations
        .filter((r) => r.status === 'active' && r.date === date && r.time === time)
        .map((r) => r.tableId),
    );
  }, [reservations, date, time]);

  const tableStates = useMemo(() => {
    const map: Record<string, 'available' | 'occupied' | 'mine' | 'too_small'> = {};
    for (const table of DINING_TABLES) {
      if (userBookedTableIds.has(table.id)) {
        map[table.id] = 'mine';
      } else if (isTableInitiallyBooked(table.id, date, time)) {
        map[table.id] = 'occupied';
      } else if (table.seats < guests) {
        map[table.id] = 'too_small';
      } else {
        map[table.id] = 'available';
      }
    }
    return map;
  }, [userBookedTableIds, date, time, guests]);

  const suitableTables = useMemo(
    () =>
      DINING_TABLES.filter((t) => tableStates[t.id] === 'available').sort(
        (a, b) => a.seats - b.seats || a.number - b.number,
      ),
    [tableStates],
  );

  const availableByZone = useMemo(() => {
    const counts: Record<'all' | HallZoneId, number> = {
      all: suitableTables.length,
      [HallZoneId.PANORAMA]: 0,
      [HallZoneId.MAIN]: 0,
      [HallZoneId.HEARTH]: 0,
      [HallZoneId.PRIVATE]: 0,
    };
    for (const table of suitableTables) {
      counts[table.zone] += 1;
    }
    return counts;
  }, [suitableTables]);

  const slotAvailability = useMemo(() => {
    const map: Record<string, number> = {};
    for (const slot of BOOKING_TIME_SLOTS) {
      const myIds = new Set(
        reservations
          .filter((r) => r.status === 'active' && r.date === date && r.time === slot)
          .map((r) => r.tableId),
      );
      map[slot] = DINING_TABLES.filter(
        (t) => !myIds.has(t.id) && !isTableInitiallyBooked(t.id, date, slot) && t.seats >= guests,
      ).length;
    }
    return map;
  }, [reservations, date, guests]);

  useEffect(() => {
    if (selectedTableId && tableStates[selectedTableId] === 'available') {
      return;
    }
    setSelectedTableId(suitableTables[0]?.id ?? null);
  }, [selectedTableId, tableStates, suitableTables]);

  const selectedTable = useMemo(
    () => DINING_TABLES.find((t) => t.id === selectedTableId) ?? null,
    [selectedTableId],
  );

  const inspectedTable = useMemo(() => {
    if (hoveredTableId) {
      return DINING_TABLES.find((t) => t.id === hoveredTableId) ?? selectedTable;
    }
    return selectedTable;
  }, [hoveredTableId, selectedTable]);

  const isCustomDate = !upcomingDates.some((d) => d.iso === date);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { table?: string; name?: string; phone?: string } = {};

    if (!selectedTable || tableStates[selectedTable.id] !== 'available') {
      nextErrors.table = 'На выбранное время нет подходящего стола. Попробуйте другой слот.';
    }
    if (guestName.trim().length < 2) {
      nextErrors.name = 'Укажите имя для встречи у входа.';
    }
    if (!isValidKzPhone(phone)) {
      nextErrors.phone = 'Введите номер в формате +7 (7XX) XXX-XX-XX.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (!selectedTable) return;

    const record: Reservation = {
      id: `res-${Date.now()}`,
      code: generateCode('ESL'),
      date,
      time,
      guests,
      tableId: selectedTable.id,
      tableNumber: selectedTable.number,
      zoneName: HALL_ZONES[selectedTable.zone].name,
      guestName: guestName.trim(),
      phone,
      occasion,
      comment: comment.trim(),
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    onCreateReservation(record);
    setConfirmed(record);
    setComment('');
    setErrors({});
  };

  const handleCopyConfirmation = async () => {
    if (!confirmed || !navigator.clipboard) return;
    const summary = `Приглашение ${confirmed.code} · ${RESTAURANT_INFO.brand} (${RESTAURANT_INFO.city}, ${RESTAURANT_INFO.address}): ${formatDateRu(confirmed.date)} в ${confirmed.time}, ${confirmed.guests} ${guestWord(confirmed.guests)}, стол №${confirmed.tableNumber} (${confirmed.zoneName}).`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="booking"
      className="relative py-24 sm:py-32 bg-[#0F1013] border-y border-white/[0.08] overflow-hidden scroll-mt-16"
    >
      {/* Subtle architectural dusk ambience */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-24 w-[480px] h-[480px] rounded-full bg-[#1C3554]/[0.16] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-12 w-[460px] h-[460px] rounded-full bg-[#C8A97E]/[0.09] blur-[120px]"
      />

      <div className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-10">
          <div>
            <p className="text-[13px] text-[#C8A97E] tracking-[0.02em] mb-2.5">
              Бронирование · {RESTAURANT_INFO.address}
            </p>
            <h2
              className="font-serif font-normal text-[#F4F1EC] leading-[1.05] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)' }}
            >
              Выберите <span className="italic text-[#E4CFAF]">ваш вечерний стол</span>
            </h2>
          </div>

          <p className="text-[14px] text-[#9A958C] max-w-[40ch] lg:text-right leading-relaxed">
            Укажите дату, время и число гостей — план зала сразу покажет свободные места у окна или
            рядом с открытым очагом.
          </p>
        </div>

        {/* Interactive horizontal Date, Time & Party selector bar */}
        <div className="bg-[#141518] border border-white/10 rounded-xl p-4 sm:p-5 mb-7 space-y-4">
          <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {upcomingDates.map((item) => {
              const active = date === item.iso;
              return (
                <button
                  key={item.iso}
                  type="button"
                  onClick={() => {
                    setDate(item.iso);
                    setConfirmed(null);
                  }}
                  aria-pressed={active}
                  className={`min-w-[88px] flex-1 px-3 py-2.5 rounded-lg border text-center transition-colors duration-150 shrink-0 ${
                    active
                      ? 'bg-[#C8A97E] border-[#C8A97E] text-[#0C0D0F]'
                      : 'bg-[#101114] border-white/[0.08] text-[#F4F1EC] hover:border-white/25'
                  }`}
                >
                  <span
                    className={`block text-[11px] leading-none ${
                      active ? 'text-[#0C0D0F]/75 font-medium' : 'text-[#8C8880]'
                    }`}
                  >
                    {item.weekday}
                  </span>
                  <span className="mt-1.5 block font-serif text-[25px] font-medium leading-none tabular-nums">
                    {item.dayNumber}
                  </span>
                  <span
                    className={`mt-1 block text-[11px] leading-none ${
                      active ? 'text-[#0C0D0F]/75' : 'text-[#8C8880]'
                    }`}
                  >
                    {item.monthShort}
                  </span>
                </button>
              );
            })}

            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => customDateInputRef.current?.showPicker?.()}
                className={`h-full min-w-[104px] px-3.5 py-2.5 rounded-lg border flex flex-col items-center justify-center gap-1.5 text-[12px] transition-colors ${
                  isCustomDate
                    ? 'bg-[#C8A97E] border-[#C8A97E] text-[#0C0D0F] font-medium'
                    : 'bg-[#101114] border-white/[0.08] text-[#B2AEA6] hover:border-white/25 hover:text-[#F4F1EC]'
                }`}
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span className="whitespace-nowrap tabular-nums">
                  {isCustomDate ? formatDateRu(date).split(',')[0] : 'Другая дата'}
                </span>
              </button>
              <input
                ref={customDateInputRef}
                type="date"
                aria-label="Выбрать произвольную дату"
                value={date}
                min={getTodayIso()}
                max={getMaxBookingDateIso()}
                onChange={(event) => {
                  if (event.target.value) {
                    setDate(event.target.value);
                    setConfirmed(null);
                  }
                }}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              {BOOKING_TIME_SLOTS.map((slot) => {
                const active = time === slot;
                const freeCount = slotAvailability[slot] ?? 0;
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setTime(slot);
                      setConfirmed(null);
                    }}
                    aria-pressed={active}
                    className={`min-h-[42px] px-4 py-2 rounded-lg border text-[13px] font-medium tabular-nums transition-colors duration-150 whitespace-nowrap shrink-0 flex items-center gap-2 ${
                      active
                        ? 'bg-[#F4F1EC] border-[#F4F1EC] text-[#0C0D0F]'
                        : freeCount === 0
                          ? 'bg-transparent border-white/[0.06] text-[#5F5C56]'
                          : 'bg-[#101114] border-white/[0.08] text-[#F4F1EC]/90 hover:border-[#C8A97E]/60'
                    }`}
                  >
                    <span>{slot}</span>
                    {active && (
                      <span className="text-[11px] text-[#0C0D0F]/65">{freeCount} св.</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between lg:justify-end gap-4 shrink-0">
              <span className="text-[13px] text-[#9A958C] whitespace-nowrap">Количество гостей</span>
              <div className="inline-flex items-center bg-[#101114] border border-white/10 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setGuests((g) => Math.max(1, g - 1));
                    setConfirmed(null);
                  }}
                  disabled={guests <= 1}
                  aria-label="Уменьшить число гостей"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#F4F1EC] hover:bg-white/10 disabled:opacity-30 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="min-w-[82px] text-center text-[14px] font-medium text-[#F4F1EC] tabular-nums">
                  {guests} {guestWord(guests)}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setGuests((g) => Math.min(10, g + 1));
                    setConfirmed(null);
                  }}
                  disabled={guests >= 10}
                  aria-label="Увеличить число гостей"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-md text-[#F4F1EC] hover:bg-white/10 disabled:opacity-30 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main 2-column architectural studio split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left column: Illuminated atmospheric SVG floor plan */}
          <div className="lg:col-span-7 bg-[#141518] border border-white/10 rounded-xl p-5 sm:p-7 flex flex-col">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar pb-4 border-b border-white/[0.08]">
              {ZONE_KEYS.map((key) => {
                const active = zoneFilter === key;
                const label = key === 'all' ? 'Все зоны' : HALL_ZONES[key].name;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setZoneFilter(key)}
                    className={`text-[13px] pb-1.5 border-b transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'text-[#F4F1EC] font-medium border-[#C8A97E]'
                        : 'text-[#8C8880] border-transparent hover:text-[#F4F1EC]'
                    }`}
                  >
                    {label} · {availableByZone[key]}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex-1 flex flex-col justify-between bg-[#0C0D10] border border-white/[0.07] rounded-lg overflow-hidden">
              <div className="p-3 sm:p-5 flex-1 flex items-center justify-center">
                <svg
                  viewBox="0 0 640 460"
                  role="group"
                  aria-label="Интерактивный план зала ресторана ESIL"
                  className="w-full h-auto max-h-[455px] select-none"
                >
                  <defs>
                    <pattern id="esil-floor-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                      <circle cx="12" cy="12" r="0.85" fill="#F4F1EC" opacity="0.065" />
                    </pattern>
                    <pattern
                      id="esil-occupied-hatch"
                      width="8"
                      height="8"
                      patternTransform="rotate(45 0 0)"
                      patternUnits="userSpaceOnUse"
                    >
                      <line x1="0" y1="0" x2="0" y2="8" stroke="#454952" strokeWidth="1.3" />
                    </pattern>
                    <linearGradient id="esil-river-grad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#16293F" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#0E1722" stopOpacity="0.25" />
                    </linearGradient>
                    <radialGradient id="esil-window-glow" cx="0%" cy="50%" r="55%">
                      <stop offset="0%" stopColor="#4A7EB3" stopOpacity="0.18" />
                      <stop offset="100%" stopColor="#4A7EB3" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="esil-hearth-glow" cx="100%" cy="62%" r="48%">
                      <stop offset="0%" stopColor="#D98B45" stopOpacity="0.24" />
                      <stop offset="60%" stopColor="#C8A97E" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#C8A97E" stopOpacity="0" />
                    </radialGradient>
                    <linearGradient id="esil-table-oak" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#23262C" />
                      <stop offset="100%" stopColor="#17191E" />
                    </linearGradient>
                    <linearGradient id="esil-table-brass" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#DFC6A1" />
                      <stop offset="100%" stopColor="#B89464" />
                    </linearGradient>
                    <linearGradient id="esil-hearth-bar" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C8A97E" stopOpacity="0.15" />
                      <stop offset="50%" stopColor="#E19B55" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#C8A97E" stopOpacity="0.15" />
                    </linearGradient>
                    <filter id="esil-brass-shadow" x="-30%" y="-30%" width="160%" height="160%">
                      <feDropShadow dx="0" dy="0" stdDeviation="7" floodColor="#C8A97E" floodOpacity="0.38" />
                    </filter>
                  </defs>

                  {/* Exterior twilight river strip along the left panoramic glass */}
                  <rect x="0" y="30" width="52" height="392" fill="url(#esil-river-grad)" />
                  <path
                    d="M14 54 C 19 102, 10 150, 15 198 C 20 246, 11 294, 16 342 C 20 374, 15 398, 13 414"
                    fill="none"
                    stroke="#6B9FD4"
                    strokeOpacity="0.18"
                    strokeWidth="1"
                  />
                  <path
                    d="M36 42 C 31 94, 41 146, 35 198 C 30 250, 40 302, 34 354 C 31 382, 36 400, 38 416"
                    fill="none"
                    stroke="#6B9FD4"
                    strokeOpacity="0.14"
                    strokeWidth="1"
                  />
                  <text
                    x="25"
                    y="226"
                    textAnchor="middle"
                    transform="rotate(-90 25 226)"
                    fill="#9AB8D9"
                    opacity="0.82"
                    fontSize="10.5"
                    letterSpacing="0.8"
                    fontFamily="Manrope, sans-serif"
                  >
                    Набережная Есиль
                  </text>

                  {/* Main architectural floor shell */}
                  <rect
                    x="52"
                    y="30"
                    width="540"
                    height="392"
                    rx="4"
                    fill="#121418"
                    stroke="#333740"
                    strokeWidth="1.2"
                  />
                  <rect x="52" y="30" width="540" height="392" rx="4" fill="url(#esil-floor-grid)" />
                  <rect x="52" y="30" width="240" height="392" fill="url(#esil-window-glow)" />
                  <rect x="332" y="160" width="260" height="262" fill="url(#esil-hearth-glow)" />

                  {/* Panoramic glass wall with subtle vertical mullions */}
                  <line x1="52" y1="48" x2="52" y2="404" stroke="#6F9ECA" strokeWidth="2.8" opacity="0.8" />
                  {[118, 188, 258, 328].map((my) => (
                    <line
                      key={my}
                      x1="48"
                      y1={my}
                      x2="56"
                      y2={my}
                      stroke="#9AB8D9"
                      strokeWidth="1.2"
                      opacity="0.65"
                    />
                  ))}

                  {/* Basalt architectural columns separating promenade from hall */}
                  {[102, 218, 334].map((cy) => (
                    <g key={cy}>
                      <rect
                        x="194"
                        y={cy}
                        width="14"
                        height="30"
                        rx="1.5"
                        fill="#1F2229"
                        stroke="#484D58"
                        strokeWidth="1"
                      />
                    </g>
                  ))}

                  {/* Private smoked-glass room */}
                  <rect
                    x="408"
                    y="30"
                    width="184"
                    height="130"
                    fill="#17191F"
                    fillOpacity="0.72"
                    stroke="#4C505B"
                    strokeWidth="1"
                    strokeDasharray="4 3"
                  />
                  <text
                    x="500"
                    y="52"
                    textAnchor="middle"
                    fill="#B2AEA6"
                    fontSize="10.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    Камерный кабинет
                  </text>

                  {/* Open wood-fired hearth counter */}
                  <rect
                    x="556"
                    y="180"
                    width="36"
                    height="224"
                    fill="#181514"
                    stroke="#3C352E"
                    strokeWidth="1"
                  />
                  <line x1="556" y1="196" x2="556" y2="388" stroke="url(#esil-hearth-bar)" strokeWidth="2.8" />
                  <text
                    x="575"
                    y="292"
                    textAnchor="middle"
                    transform="rotate(90 575 292)"
                    fill="#D7B285"
                    opacity="0.9"
                    fontSize="10"
                    letterSpacing="0.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    Открытый очаг
                  </text>

                  {/* Subtle architectural zone headings */}
                  <text
                    x="120"
                    y="54"
                    textAnchor="middle"
                    fill="#8C8880"
                    fontSize="10.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    Панорама Есиль
                  </text>
                  <text
                    x="286"
                    y="54"
                    textAnchor="middle"
                    fill="#8C8880"
                    fontSize="10.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    Основной зал
                  </text>

                  {/* Entrance break along bottom facade */}
                  <line x1="282" y1="422" x2="358" y2="422" stroke="#0C0D10" strokeWidth="4" />
                  <path
                    d="M286 422 L286 410 M354 422 L354 410"
                    stroke="#C8A97E"
                    strokeOpacity="0.5"
                    strokeWidth="1.2"
                  />
                  <text
                    x="320"
                    y="444"
                    textAnchor="middle"
                    fill="#8C8880"
                    fontSize="10.5"
                    fontFamily="Manrope, sans-serif"
                  >
                    Вход · пр. Мәңгілік Ел, 42/1
                  </text>

                  {/* Interactive dining tables */}
                  {DINING_TABLES.map((table) => {
                    const state = tableStates[table.id];
                    const isSelected = selectedTableId === table.id && state === 'available';
                    const isHovered = hoveredTableId === table.id;
                    const dimmed = zoneFilter !== 'all' && table.zone !== zoneFilter;
                    const interactive = state === 'available';

                    let fill = 'url(#esil-table-oak)';
                    let stroke = isHovered ? '#C8A97E' : '#4E535E';
                    let strokeDash: string | undefined;
                    let textColor = '#F4F1EC';
                    let subColor = '#9A958C';
                    let stateLabel = 'свободен';

                    if (isSelected) {
                      fill = 'url(#esil-table-brass)';
                      stroke = '#F0DEC1';
                      textColor = '#0C0D0F';
                      subColor = '#282117';
                      stateLabel = 'выбран';
                    } else if (state === 'mine') {
                      fill = '#182C23';
                      stroke = '#82B99E';
                      textColor = '#CBE6D8';
                      subColor = '#82B99E';
                      stateLabel = 'забронирован вами';
                    } else if (state === 'occupied') {
                      fill = 'url(#esil-occupied-hatch)';
                      stroke = '#383B43';
                      strokeDash = '3 2.5';
                      textColor = '#656972';
                      subColor = '#565A62';
                      stateLabel = 'занят';
                    } else if (state === 'too_small') {
                      fill = '#14161A';
                      stroke = '#2A2D34';
                      textColor = '#5B5E66';
                      subColor = '#4D5058';
                      stateLabel = `мало мест (до ${table.seats})`;
                    }

                    const cx = table.x + table.width / 2;
                    const cy = table.y + table.height / 2;
                    const rx =
                      table.shape === 'round'
                        ? table.width / 2
                        : table.shape === 'long'
                          ? 14
                          : 8;

                    const handleSelect = () => {
                      if (interactive) {
                        setSelectedTableId(table.id);
                        setErrors((prev) => ({ ...prev, table: undefined }));
                      }
                    };

                    return (
                      <g
                        key={table.id}
                        role={interactive ? 'button' : undefined}
                        tabIndex={interactive ? 0 : -1}
                        aria-label={`Стол №${table.number}, ${HALL_ZONES[table.zone].name}, до ${table.seats} ${guestWord(table.seats)}, ${stateLabel}`}
                        aria-pressed={interactive ? isSelected : undefined}
                        onClick={handleSelect}
                        onMouseEnter={() => setHoveredTableId(table.id)}
                        onMouseLeave={() => setHoveredTableId(null)}
                        onFocus={() => setHoveredTableId(table.id)}
                        onBlur={() => setHoveredTableId(null)}
                        onKeyDown={(event) => {
                          if (interactive && (event.key === 'Enter' || event.key === ' ')) {
                            event.preventDefault();
                            handleSelect();
                          }
                        }}
                        style={{
                          opacity: dimmed ? 0.24 : 1,
                          cursor: interactive ? 'pointer' : 'default',
                          transition: 'opacity 180ms ease',
                        }}
                      >
                        <SculptedChairs
                          table={table}
                          highlighted={isSelected || (interactive && isHovered)}
                          muted={state === 'occupied' || state === 'too_small'}
                        />

                        {isSelected && (
                          <rect
                            x={table.x - 5}
                            y={table.y - 5}
                            width={table.width + 10}
                            height={table.height + 10}
                            rx={rx + 4}
                            fill="none"
                            stroke="#C8A97E"
                            strokeWidth="1.2"
                            opacity="0.55"
                          />
                        )}

                        <rect
                          x={table.x}
                          y={table.y}
                          width={table.width}
                          height={table.height}
                          rx={rx}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={isSelected ? '1.6' : '1.15'}
                          strokeDasharray={strokeDash}
                          filter={isSelected ? 'url(#esil-brass-shadow)' : undefined}
                        />

                        <text
                          x={cx}
                          y={cy - 1}
                          textAnchor="middle"
                          fill={textColor}
                          fontSize="13.5"
                          fontWeight="600"
                          fontFamily="Manrope, sans-serif"
                        >
                          {padTable(table.number)}
                        </text>
                        <text
                          x={cx}
                          y={cy + 13}
                          textAnchor="middle"
                          fill={subColor}
                          fontSize="9.8"
                          fontFamily="Manrope, sans-serif"
                        >
                          {state === 'mine'
                            ? 'ваш'
                            : state === 'occupied'
                              ? 'занят'
                              : `${table.seats} м`}
                        </text>
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Live architectural table inspector bar */}
              <div className="px-5 py-3.5 bg-[#111216] border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-[13px]">
                {inspectedTable ? (
                  <>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                      <span className="font-semibold text-[#F4F1EC] tabular-nums">
                        Стол №{padTable(inspectedTable.number)}
                      </span>
                      <span aria-hidden="true" className="text-[#C8A97E]/60">
                        ·
                      </span>
                      <span className="text-[#C8A97E]">
                        {HALL_ZONES[inspectedTable.zone].name}
                      </span>
                      <span aria-hidden="true" className="text-white/20">
                        ·
                      </span>
                      <span className="text-[#9A958C]">{inspectedTable.feature}</span>
                    </div>
                    <span className="text-[12px] text-[#B2AEA6] tabular-nums whitespace-nowrap">
                      до {inspectedTable.seats} {guestWord(inspectedTable.seats)}
                      {tableStates[inspectedTable.id] === 'occupied'
                        ? ' · занят'
                        : tableStates[inspectedTable.id] === 'mine'
                          ? ' · ваша бронь'
                          : tableStates[inspectedTable.id] === 'too_small'
                            ? ' · мало мест'
                            : ' · свободен'}
                    </span>
                  </>
                ) : (
                  <span className="text-[#9A958C]">
                    На {time} все столы для {guests} {guestWord(guests)} заняты — выберите соседнее
                    время.
                  </span>
                )}
              </div>
            </div>

            {/* Accessible shape + border + text legend */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-[12px] text-[#9A958C]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 bg-[#1E2127] border border-[#5A5F69] rounded-[3px]"
                    aria-hidden="true"
                  />
                  <span>Свободен</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 bg-[#C8A97E] border border-[#F0DEC1] rounded-[3px]"
                    aria-hidden="true"
                  />
                  <span>Выбран</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 bg-[#15171C] border border-dashed border-[#494D56] rounded-[3px]"
                    aria-hidden="true"
                  />
                  <span>Занят</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span
                    className="w-3.5 h-3.5 bg-[#182C23] border border-[#82B99E] rounded-[3px]"
                    aria-hidden="true"
                  />
                  <span>Ваша бронь</span>
                </span>
              </div>
              <span className="tabular-nums text-[#7C7870]">От 11 гостей: {RESTAURANT_INFO.phone}</span>
            </div>
          </div>

          {/* Right column: Evening concierge booking card / digital invitation pass */}
          <div className="lg:col-span-5 bg-[#141518] border border-white/10 rounded-xl p-6 sm:p-8 flex flex-col">
            <AnimatePresence mode="wait">
              {confirmed ? (
                <motion.div
                  key="confirmed"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="flex flex-col flex-1 justify-between border border-[#C8A97E]/35 rounded-lg p-6 bg-[#101114]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 pb-5 border-b border-white/10">
                      <span className="font-serif text-[22px] tracking-[0.16em] text-[#F4F1EC]">
                        {RESTAURANT_INFO.brand}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-[#C8A97E] font-medium tabular-nums">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{confirmed.code}</span>
                      </span>
                    </div>

                    <p className="mt-6 text-[13px] text-[#C8A97E]">Стол закреплён за вами</p>
                    <h3 className="mt-1.5 font-serif text-[34px] leading-[1.08] text-[#F4F1EC]">
                      Ждём вас, {confirmed.guestName}
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-[#9A958C]">
                      Резерв сохранён на плане зала. Мы удерживаем стол в течение 20 минут от
                      выбранного времени.
                    </p>

                    <dl className="mt-7 divide-y divide-white/[0.08] border-y border-white/10 text-[14px]">
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#8C8880]">Дата и время</dt>
                        <dd className="text-[#F4F1EC] font-medium text-right tabular-nums">
                          {formatDateRu(confirmed.date)} · {confirmed.time}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#8C8880]">Стол</dt>
                        <dd className="text-[#E4CFAF] font-medium text-right tabular-nums">
                          №{padTable(confirmed.tableNumber)} · {confirmed.zoneName}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#8C8880]">Гости</dt>
                        <dd className="text-[#F4F1EC] font-medium text-right tabular-nums">
                          {confirmed.guests} {guestWord(confirmed.guests)} · {confirmed.occasion}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#8C8880]">Телефон</dt>
                        <dd className="text-[#F4F1EC] font-medium text-right tabular-nums">
                          {confirmed.phone}
                        </dd>
                      </div>
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-[#8C8880]">Адрес</dt>
                        <dd className="text-[#F4F1EC] text-right">
                          {RESTAURANT_INFO.city}, {RESTAURANT_INFO.address}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="mt-7 space-y-2.5">
                    <button
                      type="button"
                      onClick={handleCopyConfirmation}
                      className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 border border-white/15 hover:border-[#C8A97E] text-[13px] font-medium text-[#F4F1EC] rounded-lg transition-colors"
                    >
                      {copied ? (
                        <Check className="w-4 h-4 text-[#C8A97E]" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      <span>{copied ? 'Приглашение скопировано' : 'Скопировать приглашение'}</span>
                    </button>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={onOpenHistory}
                        className="min-h-[44px] px-4 py-2.5 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-lg transition-colors whitespace-nowrap"
                      >
                        Мои брони
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmed(null)}
                        className="min-h-[44px] px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.11] text-[#F4F1EC] text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap"
                      >
                        Ещё стол
                      </button>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSubmit}
                  noValidate
                  className="flex flex-col flex-1 gap-5"
                >
                  {/* Sculptural selected table readout */}
                  <div className="pb-5 border-b border-white/10">
                    {selectedTable ? (
                      <div className="flex items-start gap-4">
                        <div className="min-w-[68px] h-[68px] rounded-lg bg-[#231F19] border border-[#C8A97E]/40 flex flex-col items-center justify-center shrink-0">
                          <span className="text-[10px] text-[#C8A97E]/80 leading-none">Стол</span>
                          <span className="font-serif text-[30px] leading-none text-[#F0DEC1] tabular-nums mt-0.5">
                            {padTable(selectedTable.number)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-serif text-[25px] leading-tight text-[#F4F1EC]">
                            {HALL_ZONES[selectedTable.zone].name}
                          </p>
                          <p className="mt-1 text-[13px] text-[#9A958C]">{selectedTable.feature}</p>
                          <p className="mt-2 text-[12px] text-[#C8A97E] tabular-nums">
                            {formatDateRu(date)} · {time} · {guests} {guestWord(guests)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-2">
                        <p className="font-serif text-[24px] text-[#F4F1EC]">Нет свободных столов</p>
                        <p className="mt-1 text-[13px] text-[#E2857E]">
                          На {time} для {guests} {guestWord(guests)} все подходящие столы заняты.
                          Выберите другое время выше.
                        </p>
                      </div>
                    )}
                    {errors.table && (
                      <p className="mt-2 text-[12px] text-[#E2857E]">{errors.table}</p>
                    )}
                  </div>

                  <label className="block">
                    <span className="block text-[12px] text-[#9A958C] mb-1.5">Ваше имя</span>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(event) => {
                        setGuestName(event.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Например, Тимур"
                      autoComplete="name"
                      className="w-full min-h-[46px] px-4 py-2.5 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none transition-colors"
                    />
                    {errors.name && (
                      <span className="mt-1.5 block text-[12px] text-[#E2857E]">{errors.name}</span>
                    )}
                  </label>

                  <label className="block">
                    <span className="block text-[12px] text-[#9A958C] mb-1.5">Телефон</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(formatKzPhone(event.target.value));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="+7 (701) 000-00-00"
                      autoComplete="tel"
                      className="w-full min-h-[46px] px-4 py-2.5 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] tabular-nums focus:outline-none transition-colors"
                    />
                    {errors.phone && (
                      <span className="mt-1.5 block text-[12px] text-[#E2857E]">
                        {errors.phone}
                      </span>
                    )}
                  </label>

                  <fieldset>
                    <legend className="block text-[12px] text-[#9A958C] mb-2">Повод визита</legend>
                    <div className="grid grid-cols-2 gap-2">
                      {OCCASION_CHOICES.map((choice) => {
                        const active = occasion === choice.label;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setOccasion(choice.label)}
                            className={`min-h-[42px] px-3 py-2 rounded-lg border text-[13px] transition-colors whitespace-nowrap truncate ${
                              active
                                ? 'bg-[#231F19] border-[#C8A97E] text-[#F0DEC1] font-medium'
                                : 'bg-[#0F1013] border-white/[0.08] text-[#B2AEA6] hover:border-white/25 hover:text-[#F4F1EC]'
                            }`}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <label className="block">
                    <span className="block text-[12px] text-[#9A958C] mb-1.5">
                      Пожелания к посадке (необязательно)
                    </span>
                    <input
                      type="text"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Детский стульчик, аллергии, свечи"
                      className="w-full min-h-[46px] px-4 py-2.5 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none transition-colors"
                    />
                  </label>

                  <div className="mt-auto pt-2">
                    <button
                      type="submit"
                      disabled={!selectedTable}
                      className="w-full min-h-[50px] px-6 py-3 bg-[#C8A97E] hover:bg-[#D8BC95] disabled:bg-[#2A2C32] disabled:text-[#6D6A64] disabled:cursor-not-allowed text-[#0C0D0F] text-[14px] font-semibold rounded-lg transition-colors duration-150 tabular-nums"
                    >
                      {selectedTable
                        ? `Забронировать стол №${padTable(selectedTable.number)} · ${time}`
                        : 'Выберите свободное время'}
                    </button>
                    <p className="mt-2.5 text-center text-[12px] text-[#7D7971]">
                      Без предоплаты · бесплатная отмена в разделе «Заказы»
                    </p>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
