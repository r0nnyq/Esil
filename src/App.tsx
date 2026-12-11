import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { BookingSection } from './components/BookingSection';
import { CartDrawer } from './components/CartDrawer';
import { DeliveryStorySection } from './components/DeliveryStorySection';
import { DishModal } from './components/DishModal';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { HistoryDrawer } from './components/HistoryDrawer';
import { MenuSection } from './components/MenuSection';
import { ORDER_STAGE_ORDER, getTodayIso } from './data/restaurantData';
import {
  CartItem,
  DeliveryZone,
  Dish,
  OrderRecord,
  Reservation,
  ReservationDraft,
} from './types/restaurant';

const STORAGE_KEYS = {
  cart: 'esil_astana_cart_v1',
  orders: 'esil_astana_orders_v1',
  reservations: 'esil_astana_reservations_v1',
  zone: 'esil_astana_zone_v1',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(() => readStorage(STORAGE_KEYS.cart, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() => readStorage(STORAGE_KEYS.orders, []));
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    readStorage(STORAGE_KEYS.reservations, []),
  );
  const [selectedZoneId, setSelectedZoneId] = useState<string>(() =>
    readStorage(STORAGE_KEYS.zone, 'esil-nura'),
  );

  const [activeDish, setActiveDish] = useState<Dish | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [latestOrderId, setLatestOrderId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; actionLabel?: string; onAction?: () => void } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [draftSignal, setDraftSignal] = useState<{ draft: ReservationDraft; seq: number }>(() => ({
    draft: { date: getTodayIso(), time: '19:30', guests: 2 },
    seq: 0,
  }));

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in showcase mode
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
    } catch {
      // Ignore storage quota errors
    }
  }, [reservations]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.zone, JSON.stringify(selectedZoneId));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedZoneId]);

  useEffect(() => {
    const locked = Boolean(activeDish) || cartOpen || historyOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [activeDish, cartOpen, historyOpen]);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({ message, actionLabel, onAction });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 3000);
    },
    [],
  );

  const dishQuantities = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of cart) {
      counts[item.dishId] = (counts[item.dishId] ?? 0) + item.quantity;
    }
    return counts;
  }, [cart]);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  const activeHistoryCount = useMemo(() => {
    const activeReservations = reservations.filter((r) => r.status === 'active').length;
    return orders.length + activeReservations;
  }, [orders.length, reservations]);

  const latestOrder = useMemo(
    () => orders.find((o) => o.id === latestOrderId) ?? null,
    [orders, latestOrderId],
  );

  const handleQuickAdd = useCallback(
    (dish: Dish) => {
      const key = `${dish.id}||`;
      setLatestOrderId(null);
      setCart((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          {
            key,
            dishId: dish.id,
            name: dish.name,
            unitPrice: dish.price,
            quantity: 1,
            weight: dish.weight,
            image: dish.image,
            selectedOptions: [],
          },
        ];
      });
      showToast(`Добавлено: ${dish.name}`, 'Корзина', () => setCartOpen(true));
    },
    [showToast],
  );

  const handleQuickStep = useCallback((dish: Dish, delta: number) => {
    setCart((prev) => {
      let targetIndex = -1;
      for (let i = prev.length - 1; i >= 0; i -= 1) {
        if (prev[i].dishId === dish.id) {
          targetIndex = i;
          break;
        }
      }
      if (targetIndex === -1) return prev;
      const target = prev[targetIndex];
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        return prev.filter((_, idx) => idx !== targetIndex);
      }
      return prev.map((item, idx) => (idx === targetIndex ? { ...item, quantity: nextQty } : item));
    });
  }, []);

  const handleAddConfigured = useCallback(
    ({
      dish,
      quantity,
      selectedOptions,
      optionKey,
      note,
    }: {
      dish: Dish;
      quantity: number;
      selectedOptions: { groupTitle: string; label: string; priceDelta: number }[];
      optionKey: string;
      note: string;
    }) => {
      const unitPrice = dish.price + selectedOptions.reduce((sum, o) => sum + o.priceDelta, 0);
      setLatestOrderId(null);
      setCart((prev) => {
        const existing = prev.find((i) => i.key === optionKey);
        if (existing) {
          return prev.map((i) =>
            i.key === optionKey ? { ...i, quantity: i.quantity + quantity } : i,
          );
        }
        return [
          ...prev,
          {
            key: optionKey,
            dishId: dish.id,
            name: dish.name,
            unitPrice,
            quantity,
            weight: dish.weight,
            image: dish.image,
            selectedOptions,
            note: note || undefined,
          },
        ];
      });
      showToast(`Добавлено: ${dish.name}`, 'Корзина', () => setCartOpen(true));
    },
    [showToast],
  );

  const handleUpdateCartQuantity = useCallback((key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const handleRemoveCartItem = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const handleQuickBookingSearch = useCallback((draft: ReservationDraft) => {
    setDraftSignal((prev) => ({ draft, seq: prev.seq + 1 }));
    const target = document.getElementById('booking');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleCreateReservation = useCallback(
    (reservation: Reservation) => {
      setReservations((prev) => [reservation, ...prev]);
      showToast(`Стол №${reservation.tableNumber} забронирован на ${reservation.time}`);
    },
    [showToast],
  );

  const handleCancelReservation = useCallback(
    (id: string) => {
      setReservations((prev) =>
        prev.map((res) => (res.id === id ? { ...res, status: 'cancelled' } : res)),
      );
      showToast('Бронь отменена, стол снова доступен на плане');
    },
    [showToast],
  );

  const handleCreateOrder = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setLatestOrderId(order.id);
  }, []);

  const handleAdvanceOrderStage = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const idx = ORDER_STAGE_ORDER.indexOf(order.stage);
        const nextStage = ORDER_STAGE_ORDER[Math.min(idx + 1, ORDER_STAGE_ORDER.length - 1)];
        return { ...order, stage: nextStage };
      }),
    );
  }, []);

  const handleReorder = useCallback(
    (itemsToCopy: CartItem[]) => {
      setLatestOrderId(null);
      setCart((prev) => {
        const merged = [...prev];
        for (const incoming of itemsToCopy) {
          const existingIdx = merged.findIndex((i) => i.key === incoming.key);
          if (existingIdx >= 0) {
            merged[existingIdx] = {
              ...merged[existingIdx],
              quantity: merged[existingIdx].quantity + incoming.quantity,
            };
          } else {
            merged.push({ ...incoming });
          }
        }
        return merged;
      });
      setCartOpen(true);
      showToast('Блюда из прошлого заказа добавлены в корзину');
    },
    [showToast],
  );

  const handleChooseDeliveryZone = useCallback(
    (zone: DeliveryZone) => {
      setSelectedZoneId(zone.id);
      if (cartCount > 0) {
        setCartOpen(true);
      } else {
        showToast(`Выбрано: ${zone.name} (${zone.etaLabel})`);
        const menuEl = document.getElementById('menu');
        if (menuEl) menuEl.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [cartCount, showToast],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#0C0D0F] text-[#F4F1EC]">
      <Header
        cartCount={cartCount}
        historyCount={activeHistoryCount}
        onOpenCart={() => setCartOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          initialDraft={draftSignal.draft}
          onQuickSearch={handleQuickBookingSearch}
        />

        <MenuSection
          dishQuantities={dishQuantities}
          onSelectDish={(dish) => setActiveDish(dish)}
          onQuickAdd={handleQuickAdd}
          onQuickStep={handleQuickStep}
        />

        <BookingSection
          draftSignal={draftSignal}
          reservations={reservations}
          onCreateReservation={handleCreateReservation}
          onOpenHistory={() => setHistoryOpen(true)}
        />

        <DeliveryStorySection
          selectedZoneId={selectedZoneId}
          cartCount={cartCount}
          onChooseZone={handleChooseDeliveryZone}
        />
      </main>

      <Footer
        onOpenCart={() => setCartOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <DishModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
        onAddConfigured={handleAddConfigured}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        selectedZoneId={selectedZoneId}
        onSelectZoneId={setSelectedZoneId}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCart([])}
        onCreateOrder={handleCreateOrder}
        onAdvanceOrderStage={handleAdvanceOrderStage}
        latestOrder={latestOrder}
        onResetLatestOrder={() => setLatestOrderId(null)}
        onClose={() => setCartOpen(false)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <HistoryDrawer
        open={historyOpen}
        orders={orders}
        reservations={reservations}
        onClose={() => setHistoryOpen(false)}
        onCancelReservation={handleCancelReservation}
        onAdvanceOrderStage={handleAdvanceOrderStage}
        onReorder={handleReorder}
      />

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-40 max-w-[calc(100vw-2.5rem)] bg-[#1A1C21]/96 backdrop-blur-md border border-white/15 text-[#F4F1EC] px-4 py-3 rounded-lg shadow-[0_18px_40px_rgba(0,0,0,0.6)] flex items-center gap-4 text-[13px]"
          >
            <span className="truncate">{toast.message}</span>
            {toast.actionLabel && toast.onAction && (
              <button
                type="button"
                onClick={() => {
                  const fn = toast.onAction;
                  setToast(null);
                  fn?.();
                }}
                className="font-medium text-[#C8A97E] border-b border-[#C8A97E]/50 hover:border-[#C8A97E] whitespace-nowrap shrink-0"
              >
                {toast.actionLabel}
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
