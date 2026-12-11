import { useMemo, useState } from 'react';
import { Minus, Plus, Search, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  CATEGORY_LABELS,
  DIETARY_LABELS,
  MENU_DISHES,
  ORDERED_CATEGORIES,
  formatTenge,
} from '../data/restaurantData';
import { DietaryTag, Dish, MenuCategory } from '../types/restaurant';
import { ResilientImage } from './ResilientImage';

interface MenuSectionProps {
  dishQuantities: Record<string, number>;
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
  onQuickStep: (dish: Dish, delta: number) => void;
}

const ALL_CATEGORIES: MenuCategory[] = [MenuCategory.ALL, ...ORDERED_CATEGORIES];
const DIETARY_LIST: DietaryTag[] = [
  DietaryTag.CHEF,
  DietaryTag.VEGETARIAN,
  DietaryTag.GLUTEN_FREE,
];

interface PhotoDishCardProps {
  dish: Dish;
  quantity: number;
  aspectClass: string;
  onSelect: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
  onQuickStep: (dish: Dish, delta: number) => void;
}

function PhotoDishCard({
  dish,
  quantity,
  aspectClass,
  onSelect,
  onQuickAdd,
  onQuickStep,
}: PhotoDishCardProps) {
  const hasRequiredModifiers = Boolean(dish.modifierGroups?.some((g) => g.required));

  return (
    <article className="group bg-[#141518] border border-white/[0.08] hover:border-white/[0.18] rounded-xl overflow-hidden flex flex-col transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.85)]">
      <button
        type="button"
        onClick={() => onSelect(dish)}
        className={`relative block w-full ${aspectClass} overflow-hidden bg-[#1A1C21] text-left`}
      >
        <ResilientImage
          src={dish.image}
          alt={dish.imageAlt ?? dish.name}
          fallbackTitle={dish.name}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#141518]/55 to-transparent pointer-events-none"
        />
      </button>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-[12px] text-[#8C8880] tabular-nums">
          <span>{CATEGORY_LABELS[dish.category]}</span>
          <span aria-hidden="true">·</span>
          <span>{dish.weight}</span>
          {dish.dietary.includes(DietaryTag.CHEF) && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#C8A97E]">От шефа</span>
            </>
          )}
        </div>

        <h3 className="mt-2 font-serif text-[24px] font-medium text-[#F4F1EC] leading-[1.18]">
          <button
            type="button"
            onClick={() => onSelect(dish)}
            className="text-left hover:text-[#E4CFAF] transition-colors"
          >
            {dish.name}
          </button>
        </h3>

        <p className="mt-2.5 text-[14px] leading-[1.62] text-[#A9A59D] line-clamp-2">
          {dish.shortDescription}
        </p>

        <div className="mt-auto pt-5 flex items-center justify-between gap-4 border-t border-white/[0.08]">
          <span className="text-[16px] font-semibold text-[#F4F1EC] tabular-nums whitespace-nowrap">
            {formatTenge(dish.price)}
          </span>

          {quantity > 0 ? (
            <div className="inline-flex items-center bg-[#C8A97E] text-[#0C0D0F] rounded-md overflow-hidden">
              <button
                type="button"
                onClick={() => onQuickStep(dish, -1)}
                aria-label={`Уменьшить количество: ${dish.name}`}
                className="w-10 h-10 inline-flex items-center justify-center hover:bg-[#B89668] transition-colors"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="min-w-[28px] text-center text-[13px] font-semibold tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => (hasRequiredModifiers ? onSelect(dish) : onQuickStep(dish, 1))}
                aria-label={`Увеличить количество: ${dish.name}`}
                className="w-10 h-10 inline-flex items-center justify-center hover:bg-[#B89668] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => (hasRequiredModifiers ? onSelect(dish) : onQuickAdd(dish))}
              className="min-h-[40px] px-4 py-2 text-[13px] font-medium text-[#F4F1EC] border border-white/15 hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#0C0D0F] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              {hasRequiredModifiers ? 'Выбрать' : 'В корзину'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

interface MenuRowProps {
  dish: Dish;
  quantity: number;
  onSelect: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
  onQuickStep: (dish: Dish, delta: number) => void;
}

function MenuRow({
  dish,
  quantity,
  onSelect,
  onQuickAdd,
  onQuickStep,
}: MenuRowProps) {
  const hasRequiredModifiers = Boolean(dish.modifierGroups?.some((g) => g.required));

  return (
    <article className="py-5 px-2 -mx-2 rounded-lg border-b border-white/[0.08] hover:bg-white/[0.025] transition-colors flex items-start justify-between gap-5">
      <div className="min-w-0 flex-1">
        <h4 className="font-serif text-[21px] font-medium text-[#F4F1EC] leading-snug">
          <button
            type="button"
            onClick={() => onSelect(dish)}
            className="text-left hover:text-[#E4CFAF] transition-colors"
          >
            {dish.name}
          </button>
        </h4>

        <p className="mt-1 text-[14px] leading-[1.58] text-[#9F9B93]">
          {dish.shortDescription}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#837F77] tabular-nums">
          <span>{dish.weight}</span>
          {dish.dietary.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              <span className={tag === DietaryTag.CHEF ? 'text-[#C8A97E]' : undefined}>
                {DIETARY_LABELS[tag]}
              </span>
            </span>
          ))}
          {dish.modifierGroups && dish.modifierGroups.length > 0 && (
            <span className="inline-flex items-center gap-2">
              <span aria-hidden="true">·</span>
              <span>Есть опции</span>
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-col items-end gap-2.5 shrink-0 pt-0.5">
        <span className="text-[15px] font-semibold text-[#F4F1EC] tabular-nums whitespace-nowrap">
          {formatTenge(dish.price)}
        </span>

        {quantity > 0 ? (
          <div className="inline-flex items-center bg-[#C8A97E] text-[#0C0D0F] rounded-md overflow-hidden">
            <button
              type="button"
              onClick={() => onQuickStep(dish, -1)}
              aria-label={`Уменьшить количество: ${dish.name}`}
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#B89668] transition-colors"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <span className="min-w-[24px] text-center text-[13px] font-semibold tabular-nums">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => (hasRequiredModifiers ? onSelect(dish) : onQuickStep(dish, 1))}
              aria-label={`Увеличить количество: ${dish.name}`}
              className="w-9 h-9 inline-flex items-center justify-center hover:bg-[#B89668] transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => (hasRequiredModifiers ? onSelect(dish) : onQuickAdd(dish))}
            className="min-h-[38px] px-3.5 py-1.5 text-[13px] font-medium text-[#E4E0D8] border border-white/15 hover:border-[#C8A97E] hover:bg-[#C8A97E] hover:text-[#0C0D0F] rounded-md transition-colors duration-150 whitespace-nowrap"
          >
            {hasRequiredModifiers ? 'Выбрать' : 'Добавить'}
          </button>
        )}
      </div>
    </article>
  );
}

export function MenuSection({
  dishQuantities,
  onSelectDish,
  onQuickAdd,
  onQuickStep,
}: MenuSectionProps) {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>(MenuCategory.ALL);
  const [activeDietary, setActiveDietary] = useState<DietaryTag | null>(null);
  const [query, setQuery] = useState('');

  const normalizedQuery = query.trim().toLowerCase();
  const isDefaultShowcase =
    activeCategory === MenuCategory.ALL && activeDietary === null && normalizedQuery === '';

  const filteredDishes = useMemo(() => {
    return MENU_DISHES.filter((dish) => {
      if (activeCategory !== MenuCategory.ALL && dish.category !== activeCategory) {
        return false;
      }
      if (activeDietary && !dish.dietary.includes(activeDietary)) {
        return false;
      }
      if (normalizedQuery) {
        const haystack = `${dish.name} ${dish.shortDescription} ${dish.ingredients}`.toLowerCase();
        return haystack.includes(normalizedQuery);
      }
      return true;
    });
  }, [activeCategory, activeDietary, normalizedQuery]);

  const primarySignature = useMemo(
    () => MENU_DISHES.filter((d) => d.featuredTier === 'primary'),
    [],
  );
  const secondarySignature = useMemo(
    () => MENU_DISHES.filter((d) => d.featuredTier === 'secondary'),
    [],
  );

  const broadsheetByCategory = useMemo(() => {
    const remaining = MENU_DISHES.filter((d) => !d.image);
    return ORDERED_CATEGORIES.map((category) => ({
      category,
      dishes: remaining.filter((d) => d.category === category),
    })).filter((group) => group.dishes.length > 0);
  }, []);

  const filteredWithPhotos = useMemo(
    () => filteredDishes.filter((d) => Boolean(d.image)),
    [filteredDishes],
  );
  const filteredBroadsheet = useMemo(
    () => filteredDishes.filter((d) => !d.image),
    [filteredDishes],
  );

  const resetFilters = () => {
    setActiveCategory(MenuCategory.ALL);
    setActiveDietary(null);
    setQuery('');
  };

  return (
    <section id="menu" className="py-24 sm:py-32 scroll-mt-16">
      <div className="max-w-[1260px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/10">
          <div>
            <p className="text-[13px] text-[#C8A97E] tracking-[0.02em] mb-2.5">
              Гастрономия и доставка
            </p>
            <h2
              className="font-serif font-normal text-[#F4F1EC] leading-[1.06] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.4rem)' }}
            >
              Сезонное меню <span className="italic text-[#E4CFAF]">и заказ на дом</span>
            </h2>
            <p className="mt-3 text-[14px] text-[#9A958C] tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>Доставка по Астане от 40 мин</span>
              <span aria-hidden="true" className="text-[#C8A97E]/60">
                ·
              </span>
              <span>Бесплатно от 18 000 ₸</span>
              <span aria-hidden="true" className="text-[#C8A97E]/60">
                ·
              </span>
              <span>Самовывоз −10%</span>
            </p>
          </div>

          <div className="relative w-full lg:w-[300px]">
            <Search
              className="w-4 h-4 text-[#8C8880] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Поиск по блюдам и составу"
              aria-label="Поиск по меню"
              className="w-full min-h-[44px] pl-10 pr-9 py-2 bg-[#141518] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#6E6A63] focus:outline-none transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Очистить поиск"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 inline-flex items-center justify-center text-[#8C8880] hover:text-[#F4F1EC]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category segmented control & understated dietary toggles */}
        <div className="mt-7 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Категории меню"
            className="flex items-center gap-1 p-1 bg-[#141518] border border-white/[0.08] rounded-lg overflow-x-auto no-scrollbar"
          >
            {ALL_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[38px] px-4 py-1.5 text-[13px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#C8A97E] text-[#0C0D0F]'
                      : 'text-[#A9A59D] hover:text-[#F4F1EC]'
                  }`}
                >
                  {CATEGORY_LABELS[category]}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar py-1">
            {DIETARY_LIST.map((tag) => {
              const active = activeDietary === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveDietary((prev) => (prev === tag ? null : tag))}
                  className={`text-[13px] pb-1 border-b transition-colors duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#C8A97E] font-medium border-[#C8A97E]'
                      : 'text-[#8C8880] border-transparent hover:text-[#F4F1EC]'
                  }`}
                >
                  {DIETARY_LABELS[tag]}
                </button>
              );
            })}
          </div>
        </div>

        {isDefaultShowcase ? (
          <>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              {primarySignature.map((dish) => (
                <PhotoDishCard
                  key={dish.id}
                  dish={dish}
                  quantity={dishQuantities[dish.id] ?? 0}
                  aspectClass="aspect-[4/3]"
                  onSelect={onSelectDish}
                  onQuickAdd={onQuickAdd}
                  onQuickStep={onQuickStep}
                />
              ))}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-7"
            >
              {secondarySignature.map((dish) => (
                <PhotoDishCard
                  key={dish.id}
                  dish={dish}
                  quantity={dishQuantities[dish.id] ?? 0}
                  aspectClass="aspect-[16/10]"
                  onSelect={onSelectDish}
                  onQuickAdd={onQuickAdd}
                  onQuickStep={onQuickStep}
                />
              ))}
            </motion.div>

            {/* Editorial dark broadsheet menu */}
            <div className="mt-24 pt-16 border-t border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-12">
                <h3 className="font-serif font-normal text-[30px] sm:text-[38px] text-[#F4F1EC]">
                  Основная карта кухни и бара
                </h3>
                <p className="text-[13px] text-[#8C8880]">
                  Нажмите на название, чтобы выбрать прожарку или дополнения
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 gap-y-14">
                {broadsheetByCategory.map((group, idx) => (
                  <div key={group.category}>
                    <h4 className="font-serif text-[25px] font-normal text-[#F4F1EC] pb-3.5 border-b border-white/20 flex items-baseline gap-3">
                      <span className="text-[16px] text-[#C8A97E] tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <span>{CATEGORY_LABELS[group.category]}</span>
                    </h4>
                    <div>
                      {group.dishes.map((dish) => (
                        <MenuRow
                          key={dish.id}
                          dish={dish}
                          quantity={dishQuantities[dish.id] ?? 0}
                          onSelect={onSelectDish}
                          onQuickAdd={onQuickAdd}
                          onQuickStep={onQuickStep}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : filteredDishes.length === 0 ? (
          <div className="mt-12 bg-[#141518] border border-white/10 rounded-xl px-6 py-16 text-center">
            <p className="font-serif text-[28px] text-[#F4F1EC]">По запросу ничего не найдено</p>
            <p className="mt-2 text-[14px] text-[#9A958C]">
              Попробуйте выбрать другую категорию или изменить поисковый запрос.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 min-h-[42px] px-6 py-2.5 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[13px] font-semibold rounded-md transition-colors"
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="mt-10 space-y-10">
            <div className="flex items-center justify-between text-[13px] text-[#8C8880] tabular-nums">
              <span>Найдено позиций: {filteredDishes.length}</span>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[#F4F1EC] border-b border-white/30 hover:border-[#C8A97E] hover:text-[#E4CFAF] transition-colors"
              >
                Показать всё меню
              </button>
            </div>

            {filteredWithPhotos.length > 0 && (
              <div
                className={`grid grid-cols-1 gap-7 ${
                  filteredWithPhotos.length <= 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {filteredWithPhotos.map((dish) => (
                  <PhotoDishCard
                    key={dish.id}
                    dish={dish}
                    quantity={dishQuantities[dish.id] ?? 0}
                    aspectClass="aspect-[4/3]"
                    onSelect={onSelectDish}
                    onQuickAdd={onQuickAdd}
                    onQuickStep={onQuickStep}
                  />
                ))}
              </div>
            )}

            {filteredBroadsheet.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-16 border-t border-white/10">
                {filteredBroadsheet.map((dish) => (
                  <MenuRow
                    key={dish.id}
                    dish={dish}
                    quantity={dishQuantities[dish.id] ?? 0}
                    onSelect={onSelectDish}
                    onQuickAdd={onQuickAdd}
                    onQuickStep={onQuickStep}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
