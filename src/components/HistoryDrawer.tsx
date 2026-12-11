import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ORDER_STAGE_LABELS,
  PAYMENT_LABELS,
  formatDateRu,
  formatTenge,
} from '../data/restaurantData';
import { CartItem, FulfillmentMode, OrderRecord, OrderStage, Reservation } from '../types/restaurant';

interface HistoryDrawerProps {
  open: boolean;
  orders: OrderRecord[];
  reservations: Reservation[];
  onClose: () => void;
  onCancelReservation: (id: string) => void;
  onAdvanceOrderStage: (id: string) => void;
  onReorder: (items: CartItem[]) => void;
}

export function HistoryDrawer({
  open,
  orders,
  reservations,
  onClose,
  onCancelReservation,
  onAdvanceOrderStage,
  onReorder,
}: HistoryDrawerProps) {
  const [tab, setTab] = useState<'orders' | 'reservations'>('orders');

  useEffect(() => {
    if (!open) return;
    if (orders.length === 0 && reservations.length > 0) {
      setTab('reservations');
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, orders.length, reservations.length, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex justify-end"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Мои заказы и бронирования"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[490px] bg-[#141518] text-[#F4F1EC] h-full flex flex-col border-l border-white/10"
          >
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
              <h2 className="font-serif text-[28px] font-normal text-[#F4F1EC] leading-none">
                Мои заказы и брони
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть историю"
                className="w-10 h-10 -mr-2 inline-flex items-center justify-center text-[#B2AEA6] hover:text-[#F4F1EC] hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pt-5">
              <div className="grid grid-cols-2 p-1 bg-[#0F1013] border border-white/[0.08] rounded-lg">
                <button
                  type="button"
                  onClick={() => setTab('orders')}
                  className={`min-h-[38px] text-[13px] font-medium rounded-md tabular-nums transition-colors ${
                    tab === 'orders'
                      ? 'bg-[#C8A97E] text-[#0C0D0F]'
                      : 'text-[#A9A59D] hover:text-[#F4F1EC]'
                  }`}
                >
                  Доставка · {orders.length}
                </button>
                <button
                  type="button"
                  onClick={() => setTab('reservations')}
                  className={`min-h-[38px] text-[13px] font-medium rounded-md tabular-nums transition-colors ${
                    tab === 'reservations'
                      ? 'bg-[#C8A97E] text-[#0C0D0F]'
                      : 'text-[#A9A59D] hover:text-[#F4F1EC]'
                  }`}
                >
                  Бронирования · {reservations.length}
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-5">
              {tab === 'orders' ? (
                orders.length === 0 ? (
                  <div className="py-20 text-center">
                    <p className="font-serif text-[28px] text-[#F4F1EC]">Заказов пока нет</p>
                    <p className="mt-2 text-[14px] text-[#9A958C]">
                      После оформления доставки здесь появится чек и статус приготовления.
                    </p>
                    <a
                      href="#menu"
                      onClick={onClose}
                      className="mt-6 min-h-[42px] inline-flex items-center justify-center px-6 py-2 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-lg transition-colors"
                    >
                      Выбрать блюда
                    </a>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.08]">
                    {orders.map((order) => {
                      const stageLabel =
                        order.mode === FulfillmentMode.PICKUP
                          ? ORDER_STAGE_LABELS[order.stage].pickupTitle
                          : ORDER_STAGE_LABELS[order.stage].title;
                      return (
                        <article key={order.id} className="py-5 first:pt-1">
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="text-[14px] font-medium text-[#F4F1EC] tabular-nums">
                              Заказ #{order.code}
                            </p>
                            <span
                              className={`text-[12px] font-medium ${
                                order.stage === OrderStage.DELIVERED
                                  ? 'text-[#8C8880]'
                                  : 'text-[#C8A97E]'
                              }`}
                            >
                              {stageLabel}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#8C8880]">
                            {order.addressLine} · {PAYMENT_LABELS[order.paymentMethod]}
                          </p>

                          <ul className="mt-3 space-y-1 text-[13px] text-[#B2AEA6]">
                            {order.items.map((item) => (
                              <li key={item.key} className="flex justify-between gap-3">
                                <span>
                                  {item.name} × {item.quantity}
                                </span>
                                <span className="tabular-nums whitespace-nowrap text-[#E4E0D8]">
                                  {formatTenge(item.unitPrice * item.quantity)}
                                </span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-3.5 pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                            <span className="text-[14px] font-semibold text-[#E4CFAF] tabular-nums">
                              {formatTenge(order.total)}
                            </span>
                            <div className="flex items-center gap-4 text-[12px] font-medium">
                              {order.stage !== OrderStage.DELIVERED && (
                                <button
                                  type="button"
                                  onClick={() => onAdvanceOrderStage(order.id)}
                                  className="text-[#C8A97E] hover:underline"
                                >
                                  Следующий этап
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onReorder(order.items);
                                  onClose();
                                }}
                                className="text-[#F4F1EC] hover:underline"
                              >
                                Повторить
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )
              ) : reservations.length === 0 ? (
                <div className="py-20 text-center">
                  <p className="font-serif text-[28px] text-[#F4F1EC]">Бронирований пока нет</p>
                  <p className="mt-2 text-[14px] text-[#9A958C]">
                    Выберите удобный стол на интерактивном плане зала.
                  </p>
                  <a
                    href="#booking"
                    onClick={onClose}
                    className="mt-6 min-h-[42px] inline-flex items-center justify-center px-6 py-2 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-lg transition-colors"
                  >
                    Забронировать стол
                  </a>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.08]">
                  {reservations.map((res) => (
                    <article key={res.id} className="py-5 first:pt-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <p className="text-[14px] font-medium text-[#F4F1EC] tabular-nums">
                          {res.code} · {formatDateRu(res.date)}, {res.time}
                        </p>
                        <span
                          className={`text-[12px] font-medium ${
                            res.status === 'active' ? 'text-[#82B99E]' : 'text-[#8C8880]'
                          }`}
                        >
                          {res.status === 'active' ? 'Подтверждена' : 'Отменена'}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[13px] text-[#B2AEA6] tabular-nums">
                        Стол №{String(res.tableNumber).padStart(2, '0')} ({res.zoneName}) ·{' '}
                        {res.guests} гост. · {res.occasion}
                      </p>
                      <p className="mt-0.5 text-[12px] text-[#8C8880] tabular-nums">
                        {res.guestName} · {res.phone}
                      </p>
                      {res.comment && (
                        <p className="mt-1 text-[12px] text-[#8C8880] italic">«{res.comment}»</p>
                      )}
                      {res.status === 'active' && (
                        <button
                          type="button"
                          onClick={() => onCancelReservation(res.id)}
                          className="mt-3 text-[12px] font-medium text-[#E2857E] hover:underline"
                        >
                          Отменить бронь и освободить стол
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
