import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, Minus, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  DELIVERY_TIME_OPTIONS,
  DELIVERY_ZONES,
  ORDER_STAGE_LABELS,
  ORDER_STAGE_ORDER,
  PAYMENT_LABELS,
  PROMO_CODES,
  RESTAURANT_INFO,
  formatKzPhone,
  formatTenge,
  generateCode,
  isValidKzPhone,
} from '../data/restaurantData';
import {
  CartItem,
  FulfillmentMode,
  OrderRecord,
  OrderStage,
  PaymentMethod,
} from '../types/restaurant';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  selectedZoneId: string;
  onSelectZoneId: (zoneId: string) => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onCreateOrder: (order: OrderRecord) => void;
  onAdvanceOrderStage: (orderId: string) => void;
  latestOrder: OrderRecord | null;
  onResetLatestOrder: () => void;
  onClose: () => void;
  onOpenHistory: () => void;
}

const DELIVERY_ONLY_ZONES = DELIVERY_ZONES.filter((z) => z.mode === FulfillmentMode.DELIVERY);

export function CartDrawer({
  open,
  items,
  selectedZoneId,
  onSelectZoneId,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCreateOrder,
  onAdvanceOrderStage,
  latestOrder,
  onResetLatestOrder,
  onClose,
  onOpenHistory,
}: CartDrawerProps) {
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [cutlery, setCutlery] = useState(2);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [apartment, setApartment] = useState('');
  const [deliveryTime, setDeliveryTime] = useState(DELIVERY_TIME_OPTIONS[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.KASPI);
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<{ name?: string; phone?: string; street?: string }>({});

  const activeZone = useMemo(
    () => DELIVERY_ZONES.find((z) => z.id === selectedZoneId) ?? DELIVERY_ZONES[0],
    [selectedZoneId],
  );
  const isPickup = activeZone.mode === FulfillmentMode.PICKUP;

  useEffect(() => {
    if (!open) return;
    if (latestOrder && items.length === 0) {
      setStep('success');
    } else if (step === 'success' && !latestOrder) {
      setStep('cart');
    }
  }, [open, latestOrder, items.length, step]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items],
  );

  const promoDetails = appliedPromo ? PROMO_CODES[appliedPromo] : null;

  const discount = useMemo(() => {
    if (isPickup) {
      return Math.round(subtotal * RESTAURANT_INFO.pickupDiscountRate);
    }
    if (promoDetails?.type === 'percent') {
      return Math.round(subtotal * promoDetails.value);
    }
    return 0;
  }, [isPickup, promoDetails, subtotal]);

  const deliveryFee = useMemo(() => {
    if (items.length === 0 || isPickup) return 0;
    if (promoDetails?.type === 'free_delivery') return 0;
    if (subtotal >= activeZone.freeFrom) return 0;
    return activeZone.fee;
  }, [items.length, isPickup, promoDetails, subtotal, activeZone]);

  const total = Math.max(0, subtotal - discount + deliveryFee);
  const remainingForFree = isPickup ? 0 : Math.max(0, activeZone.freeFrom - subtotal);
  const freeProgress =
    isPickup || activeZone.freeFrom === 0 ? 100 : Math.min(100, (subtotal / activeZone.freeFrom) * 100);

  const handleModeSwitch = (mode: FulfillmentMode) => {
    if (mode === FulfillmentMode.PICKUP) {
      onSelectZoneId('pickup');
    } else if (isPickup) {
      onSelectZoneId(DELIVERY_ONLY_ZONES[0].id);
    }
  };

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (!PROMO_CODES[code]) {
      setPromoError('Промокод не найден. Попробуйте ESIL10 или ASTANA.');
      return;
    }
    setAppliedPromo(code);
    setPromoError('');
  };

  const handleSubmitOrder = (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; phone?: string; street?: string } = {};

    if (customerName.trim().length < 2) {
      nextErrors.name = 'Укажите ваше имя.';
    }
    if (!isValidKzPhone(phone)) {
      nextErrors.phone = 'Введите номер в формате +7 (7XX) XXX-XX-XX.';
    }
    if (!isPickup && street.trim().length < 4) {
      nextErrors.street = 'Укажите улицу и номер дома в Астане.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const addressLine = isPickup
      ? `${RESTAURANT_INFO.city}, ${RESTAURANT_INFO.address} (самовывоз)`
      : `${RESTAURANT_INFO.city}, ${street.trim()}${apartment.trim() ? `, ${apartment.trim()}` : ''}`;

    const order: OrderRecord = {
      id: `ord-${Date.now()}`,
      code: generateCode('ESL'),
      mode: activeZone.mode,
      zoneName: activeZone.name,
      etaLabel: activeZone.etaLabel,
      deliveryTimeLabel: deliveryTime,
      addressLine,
      customerName: customerName.trim(),
      phone,
      paymentMethod,
      cutlery,
      comment: comment.trim(),
      promoCode: isPickup ? 'САМОВЫВОЗ −10%' : appliedPromo ?? undefined,
      items: [...items],
      subtotal,
      discount,
      deliveryFee,
      total,
      stage: OrderStage.CONFIRMED,
      createdAt: new Date().toISOString(),
    };

    onCreateOrder(order);
    onClearCart();
    setComment('');
    setErrors({});
    setStep('success');
  };

  const handleCloseDrawer = () => {
    if (step === 'success') {
      onResetLatestOrder();
      setStep('cart');
    }
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm flex justify-end"
          onClick={handleCloseDrawer}
          role="dialog"
          aria-modal="true"
          aria-label="Корзина и оформление заказа"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[490px] bg-[#141518] text-[#F4F1EC] h-full flex flex-col border-l border-white/10"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                {step === 'checkout' && (
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    aria-label="Вернуться в корзину"
                    className="w-9 h-9 -ml-2 inline-flex items-center justify-center text-[#F4F1EC] hover:bg-white/10 rounded-md transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <h2 className="font-serif text-[28px] font-normal text-[#F4F1EC] leading-none">
                  {step === 'cart'
                    ? 'Корзина'
                    : step === 'checkout'
                      ? 'Оформление заказа'
                      : 'Заказ оформлен'}
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCloseDrawer}
                aria-label="Закрыть корзину"
                className="w-10 h-10 -mr-2 inline-flex items-center justify-center text-[#B2AEA6] hover:text-[#F4F1EC] hover:bg-white/10 rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {step === 'success' && latestOrder ? (
              <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 bg-[#231F19] border border-[#C8A97E]/40 text-[#C8A97E] inline-flex items-center justify-center rounded-lg">
                    <Check className="w-5 h-5" />
                  </div>
                  <p className="mt-4 text-[13px] text-[#C8A97E] font-medium tabular-nums">
                    Заказ #{latestOrder.code} подтверждён
                  </p>
                  <h3 className="mt-1 font-serif text-[32px] leading-tight text-[#F4F1EC]">
                    {latestOrder.mode === FulfillmentMode.PICKUP
                      ? ORDER_STAGE_LABELS[latestOrder.stage].pickupTitle
                      : ORDER_STAGE_LABELS[latestOrder.stage].title}
                  </h3>
                  <p className="mt-2 text-[14px] text-[#A9A59D] leading-relaxed">
                    {latestOrder.mode === FulfillmentMode.PICKUP
                      ? ORDER_STAGE_LABELS[latestOrder.stage].pickupHint
                      : ORDER_STAGE_LABELS[latestOrder.stage].hint}
                  </p>

                  {/* 4-step order tracker */}
                  <div className="mt-6 py-5 border-y border-white/10">
                    <div className="grid grid-cols-4 gap-2">
                      {ORDER_STAGE_ORDER.map((stageKey, index) => {
                        const currentIndex = ORDER_STAGE_ORDER.indexOf(latestOrder.stage);
                        const reached = index <= currentIndex;
                        const label =
                          latestOrder.mode === FulfillmentMode.PICKUP
                            ? ORDER_STAGE_LABELS[stageKey].pickupTitle
                            : ORDER_STAGE_LABELS[stageKey].title;
                        return (
                          <div key={stageKey}>
                            <div
                              className={`h-1 w-full rounded-full transition-colors ${
                                reached ? 'bg-[#C8A97E]' : 'bg-white/12'
                              }`}
                            />
                            <p
                              className={`mt-2 text-[11px] leading-tight ${
                                reached ? 'text-[#F4F1EC] font-medium' : 'text-[#78746D]'
                              }`}
                            >
                              {label}
                            </p>
                          </div>
                        );
                      })}
                    </div>

                    {latestOrder.stage !== OrderStage.DELIVERED && (
                      <button
                        type="button"
                        onClick={() => onAdvanceOrderStage(latestOrder.id)}
                        className="mt-4 text-[12px] font-medium text-[#C8A97E] border-b border-[#C8A97E]/45 hover:border-[#C8A97E] transition-colors"
                      >
                        Переключить на следующий этап
                      </button>
                    )}
                  </div>

                  <dl className="mt-5 space-y-2.5 text-[13px]">
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8C8880]">Адрес</dt>
                      <dd className="text-[#F4F1EC] text-right">{latestOrder.addressLine}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8C8880]">Время</dt>
                      <dd className="text-[#F4F1EC] text-right tabular-nums">
                        {latestOrder.deliveryTimeLabel} ({latestOrder.etaLabel})
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="text-[#8C8880]">Оплата</dt>
                      <dd className="text-[#F4F1EC] text-right">
                        {PAYMENT_LABELS[latestOrder.paymentMethod]}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 pt-4 border-t border-white/[0.08] space-y-2 text-[13px]">
                    {latestOrder.items.map((item) => (
                      <div key={item.key} className="flex justify-between gap-3">
                        <span className="text-[#A9A59D]">
                          {item.name} × {item.quantity}
                        </span>
                        <span className="text-[#F4F1EC] tabular-nums whitespace-nowrap">
                          {formatTenge(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                    <div className="pt-3 border-t border-white/10 flex justify-between text-[15px] font-semibold text-[#F4F1EC] tabular-nums">
                      <span>Итого</span>
                      <span className="text-[#E4CFAF]">{formatTenge(latestOrder.total)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      handleCloseDrawer();
                      onOpenHistory();
                    }}
                    className="min-h-[44px] px-4 py-2.5 border border-white/15 hover:border-[#C8A97E] text-[13px] font-medium text-[#F4F1EC] rounded-lg transition-colors"
                  >
                    История заказов
                  </button>
                  <button
                    type="button"
                    onClick={handleCloseDrawer}
                    className="min-h-[44px] px-4 py-2.5 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-lg transition-colors"
                  >
                    Вернуться в меню
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <p className="font-serif text-[30px] text-[#F4F1EC]">Корзина пока пуста</p>
                <p className="mt-2.5 text-[14px] text-[#9A958C] max-w-[30ch] leading-relaxed">
                  Добавьте блюда из меню — доставим по Астане от 40 минут или подготовим к
                  самовывозу со скидкой 10%.
                </p>
                <a
                  href="#menu"
                  onClick={handleCloseDrawer}
                  className="mt-7 min-h-[44px] inline-flex items-center justify-center px-6 py-2.5 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-lg transition-colors"
                >
                  Перейти к меню
                </a>
              </div>
            ) : step === 'cart' ? (
              <>
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                  <div className="grid grid-cols-2 p-1 bg-[#0F1013] border border-white/[0.08] rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleModeSwitch(FulfillmentMode.DELIVERY)}
                      className={`min-h-[38px] text-[13px] font-medium rounded-md transition-colors ${
                        !isPickup
                          ? 'bg-[#C8A97E] text-[#0C0D0F]'
                          : 'text-[#A9A59D] hover:text-[#F4F1EC]'
                      }`}
                    >
                      Доставка
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeSwitch(FulfillmentMode.PICKUP)}
                      className={`min-h-[38px] text-[13px] font-medium rounded-md transition-colors ${
                        isPickup
                          ? 'bg-[#C8A97E] text-[#0C0D0F]'
                          : 'text-[#A9A59D] hover:text-[#F4F1EC]'
                      }`}
                    >
                      Самовывоз · −10%
                    </button>
                  </div>

                  {!isPickup ? (
                    <div className="text-[12px] text-[#A9A59D]">
                      <div className="flex justify-between gap-2 mb-2 tabular-nums">
                        <span>
                          {remainingForFree === 0 || promoDetails?.type === 'free_delivery'
                            ? `Бесплатная доставка (${activeZone.name})`
                            : `До бесплатной доставки: ${formatTenge(remainingForFree)}`}
                        </span>
                        <span className="text-[#8C8880]">{activeZone.etaLabel}</span>
                      </div>
                      <div className="h-1 bg-white/10 w-full rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#C8A97E] transition-transform duration-300 origin-left"
                          style={{
                            transform: `scaleX(${
                              promoDetails?.type === 'free_delivery' ? 1 : freeProgress / 100
                            })`,
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <p className="text-[13px] text-[#E4CFAF] bg-[#231F19] border border-[#C8A97E]/30 rounded-lg px-4 py-3">
                      Самовывоз с {RESTAURANT_INFO.address} через {activeZone.etaLabel}. Скидка 10%
                      уже применена.
                    </p>
                  )}

                  <ul className="divide-y divide-white/[0.08] border-t border-white/10">
                    {items.map((item) => (
                      <li key={item.key} className="py-4 flex items-start justify-between gap-4">
                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium text-[#F4F1EC] leading-snug">
                            {item.name}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#8C8880] tabular-nums">
                            {item.weight} · {formatTenge(item.unitPrice)}
                          </p>
                          {item.selectedOptions.length > 0 && (
                            <p className="mt-1 text-[12px] text-[#B2AEA6] leading-snug">
                              {item.selectedOptions.map((o) => o.label).join(' · ')}
                            </p>
                          )}
                          {item.note && (
                            <p className="mt-1 text-[12px] text-[#8C8880] italic">«{item.note}»</p>
                          )}

                          <div className="mt-3 flex items-center gap-3">
                            <div className="inline-flex items-center bg-[#0F1013] border border-white/12 rounded-md overflow-hidden">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Уменьшить количество: ${item.name}`}
                                className="w-8 h-8 inline-flex items-center justify-center text-[#F4F1EC] hover:bg-white/10"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="min-w-[26px] text-center text-[13px] font-medium tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Увеличить количество: ${item.name}`}
                                className="w-8 h-8 inline-flex items-center justify-center text-[#F4F1EC] hover:bg-white/10"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Удалить ${item.name}`}
                              className="text-[#8C8880] hover:text-[#E2857E] p-1.5 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <span className="text-[14px] font-semibold text-[#F4F1EC] tabular-nums whitespace-nowrap">
                          {formatTenge(item.unitPrice * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-4">
                    <span className="text-[14px] text-[#E4E0D8]">Приборы и салфетки</span>
                    <div className="inline-flex items-center bg-[#0F1013] border border-white/12 rounded-md overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setCutlery((c) => Math.max(0, c - 1))}
                        aria-label="Уменьшить количество приборов"
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-white/10"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="min-w-[28px] text-center text-[13px] font-medium tabular-nums">
                        {cutlery}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCutlery((c) => Math.min(12, c + 1))}
                        aria-label="Увеличить количество приборов"
                        className="w-9 h-9 inline-flex items-center justify-center hover:bg-white/10"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {!isPickup && (
                    <div className="pt-4 border-t border-white/[0.08]">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={promoInput}
                          onChange={(event) => {
                            setPromoInput(event.target.value);
                            if (promoError) setPromoError('');
                          }}
                          placeholder="Промокод (ESIL10 или ASTANA)"
                          aria-label="Промокод"
                          className="flex-1 min-h-[42px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[13px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleApplyPromo}
                          className="min-h-[42px] px-4 py-2 border border-white/15 hover:border-[#C8A97E] text-[13px] font-medium text-[#F4F1EC] rounded-lg transition-colors whitespace-nowrap"
                        >
                          Применить
                        </button>
                      </div>
                      {promoError && <p className="mt-1.5 text-[12px] text-[#E2857E]">{promoError}</p>}
                      {promoDetails && (
                        <div className="mt-1.5 flex items-center justify-between text-[12px] text-[#C8A97E]">
                          <span>{promoDetails.label}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedPromo(null);
                              setPromoInput('');
                            }}
                            className="underline"
                          >
                            Убрать
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="px-6 py-5 bg-[#101114] border-t border-white/10 space-y-2">
                  <div className="flex justify-between text-[13px] text-[#A9A59D] tabular-nums">
                    <span>Блюда</span>
                    <span>{formatTenge(subtotal)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[13px] text-[#C8A97E] tabular-nums">
                      <span>{isPickup ? 'Скидка за самовывоз (10%)' : `Скидка (${appliedPromo})`}</span>
                      <span>−{formatTenge(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[13px] text-[#A9A59D] tabular-nums">
                    <span>{isPickup ? 'Самовывоз' : `Доставка · ${activeZone.name}`}</span>
                    <span>{deliveryFee === 0 ? 'Бесплатно' : formatTenge(deliveryFee)}</span>
                  </div>
                  <div className="pt-2.5 border-t border-white/10 flex justify-between text-[16px] font-semibold text-[#F4F1EC] tabular-nums">
                    <span>К оплате</span>
                    <span className="text-[#E4CFAF]">{formatTenge(total)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-3 w-full min-h-[48px] px-6 py-3 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[14px] font-semibold rounded-lg transition-colors"
                  >
                    Перейти к оформлению
                  </button>
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmitOrder} noValidate className="flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                  <div className="grid grid-cols-2 p-1 bg-[#0F1013] border border-white/[0.08] rounded-lg">
                    <button
                      type="button"
                      onClick={() => handleModeSwitch(FulfillmentMode.DELIVERY)}
                      className={`min-h-[38px] text-[13px] font-medium rounded-md transition-colors ${
                        !isPickup ? 'bg-[#C8A97E] text-[#0C0D0F]' : 'text-[#A9A59D]'
                      }`}
                    >
                      Доставка
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModeSwitch(FulfillmentMode.PICKUP)}
                      className={`min-h-[38px] text-[13px] font-medium rounded-md transition-colors ${
                        isPickup ? 'bg-[#C8A97E] text-[#0C0D0F]' : 'text-[#A9A59D]'
                      }`}
                    >
                      Самовывоз · −10%
                    </button>
                  </div>

                  {!isPickup ? (
                    <>
                      <label className="block">
                        <span className="block text-[12px] text-[#8C8880] mb-1.5">Район Астаны</span>
                        <select
                          value={activeZone.id}
                          onChange={(event) => onSelectZoneId(event.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] bg-[#0F1013] focus:outline-none [&>option]:bg-[#141518]"
                        >
                          {DELIVERY_ONLY_ZONES.map((zone) => (
                            <option key={zone.id} value={zone.id}>
                              {zone.name} · {zone.etaLabel}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="block text-[12px] text-[#8C8880] mb-1.5">
                          Улица и номер дома
                        </span>
                        <input
                          type="text"
                          value={street}
                          onChange={(event) => {
                            setStreet(event.target.value);
                            if (errors.street) setErrors((prev) => ({ ...prev, street: undefined }));
                          }}
                          placeholder="ул. Достык, 18"
                          className="w-full min-h-[44px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                        />
                        {errors.street && (
                          <span className="mt-1 block text-[12px] text-[#E2857E]">
                            {errors.street}
                          </span>
                        )}
                      </label>

                      <label className="block">
                        <span className="block text-[12px] text-[#8C8880] mb-1.5">
                          Квартира / офис, подъезд, этаж
                        </span>
                        <input
                          type="text"
                          value={apartment}
                          onChange={(event) => setApartment(event.target.value)}
                          placeholder="кв. 44, подъезд 2, 7 этаж"
                          className="w-full min-h-[44px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                        />
                      </label>
                    </>
                  ) : (
                    <div className="p-4 bg-[#0F1013] border border-white/10 rounded-lg text-[13px] text-[#A9A59D]">
                      <p className="font-medium text-[#F4F1EC]">Пункт выдачи ESIL</p>
                      <p className="mt-1">
                        {RESTAURANT_INFO.city}, {RESTAURANT_INFO.address} ({RESTAURANT_INFO.district})
                      </p>
                    </div>
                  )}

                  <label className="block">
                    <span className="block text-[12px] text-[#8C8880] mb-1.5">
                      {isPickup ? 'Когда подготовить' : 'Время доставки'}
                    </span>
                    <select
                      value={deliveryTime}
                      onChange={(event) => setDeliveryTime(event.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2 border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] bg-[#0F1013] focus:outline-none [&>option]:bg-[#141518]"
                    >
                      {DELIVERY_TIME_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="block text-[12px] text-[#8C8880] mb-1.5">Имя получателя</span>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(event) => {
                        setCustomerName(event.target.value);
                        if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Мадина"
                      autoComplete="name"
                      className="w-full min-h-[44px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                    />
                    {errors.name && (
                      <span className="mt-1 block text-[12px] text-[#E2857E]">{errors.name}</span>
                    )}
                  </label>

                  <label className="block">
                    <span className="block text-[12px] text-[#8C8880] mb-1.5">Телефон</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(event) => {
                        setPhone(formatKzPhone(event.target.value));
                        if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      placeholder="+7 (701) 000-00-00"
                      autoComplete="tel"
                      className="w-full min-h-[44px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] tabular-nums focus:outline-none"
                    />
                    {errors.phone && (
                      <span className="mt-1 block text-[12px] text-[#E2857E]">{errors.phone}</span>
                    )}
                  </label>

                  <fieldset>
                    <legend className="block text-[12px] text-[#8C8880] mb-2">Способ оплаты</legend>
                    <div className="space-y-2">
                      {Object.values(PaymentMethod).map((method) => {
                        const checked = paymentMethod === method;
                        return (
                          <button
                            key={method}
                            type="button"
                            aria-pressed={checked}
                            onClick={() => setPaymentMethod(method)}
                            className={`w-full min-h-[42px] px-3.5 py-2 border rounded-lg text-left text-[13px] font-medium transition-colors ${
                              checked
                                ? 'border-[#C8A97E] bg-[#231F19] text-[#F4F1EC]'
                                : 'border-white/10 bg-[#0F1013] text-[#A9A59D] hover:border-white/25'
                            }`}
                          >
                            {PAYMENT_LABELS[method]}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>

                  <label className="block">
                    <span className="block text-[12px] text-[#8C8880] mb-1.5">
                      Комментарий курьеру (необязательно)
                    </span>
                    <input
                      type="text"
                      value={comment}
                      onChange={(event) => setComment(event.target.value)}
                      placeholder="Код домофона, не звонить в дверь"
                      className="w-full min-h-[44px] px-3.5 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="px-6 py-5 bg-[#101114] border-t border-white/10">
                  <div className="flex justify-between text-[15px] font-semibold text-[#F4F1EC] tabular-nums mb-3">
                    <span>Итого к оплате</span>
                    <span className="text-[#E4CFAF]">{formatTenge(total)}</span>
                  </div>
                  <button
                    type="submit"
                    className="w-full min-h-[48px] px-6 py-3 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[14px] font-semibold rounded-lg transition-colors"
                  >
                    Подтвердить заказ
                  </button>
                </div>
              </form>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
