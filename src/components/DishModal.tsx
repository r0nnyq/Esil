import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORY_LABELS, DIETARY_LABELS, formatTenge } from '../data/restaurantData';
import { Dish } from '../types/restaurant';
import { ResilientImage } from './ResilientImage';

interface DishModalProps {
  dish: Dish | null;
  onClose: () => void;
  onAddConfigured: (payload: {
    dish: Dish;
    quantity: number;
    selectedOptions: { groupTitle: string; label: string; priceDelta: number }[];
    optionKey: string;
    note: string;
  }) => void;
}

export function DishModal({ dish, onClose, onAddConfigured }: DishModalProps) {
  const [selectedByGroup, setSelectedByGroup] = useState<Record<string, string[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!dish) return;
    const defaults: Record<string, string[]> = {};
    for (const group of dish.modifierGroups ?? []) {
      if (group.required && group.options.length > 0) {
        const preferred =
          group.options.find((o) => o.label.includes('рекомендуем')) ?? group.options[0];
        defaults[group.id] = [preferred.id];
      } else {
        defaults[group.id] = [];
      }
    }
    setSelectedByGroup(defaults);
    setQuantity(1);
    setNote('');
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dish, onClose]);

  const resolvedOptions = useMemo(() => {
    if (!dish) return [];
    const list: { groupTitle: string; optionId: string; label: string; priceDelta: number }[] = [];
    for (const group of dish.modifierGroups ?? []) {
      const chosenIds = selectedByGroup[group.id] ?? [];
      for (const option of group.options) {
        if (chosenIds.includes(option.id)) {
          list.push({
            groupTitle: group.title,
            optionId: option.id,
            label: option.label,
            priceDelta: option.priceDelta,
          });
        }
      }
    }
    return list;
  }, [dish, selectedByGroup]);

  const unitPrice = useMemo(() => {
    if (!dish) return 0;
    return dish.price + resolvedOptions.reduce((sum, item) => sum + item.priceDelta, 0);
  }, [dish, resolvedOptions]);

  const toggleOption = (groupId: string, optionId: string, multiple: boolean) => {
    setSelectedByGroup((prev) => {
      const current = prev[groupId] ?? [];
      if (!multiple) {
        return { ...prev, [groupId]: [optionId] };
      }
      const exists = current.includes(optionId);
      return {
        ...prev,
        [groupId]: exists ? current.filter((id) => id !== optionId) : [...current, optionId],
      };
    });
  };

  const handleConfirm = () => {
    if (!dish) return;
    const cleanNote = note.trim();
    const optionKey = resolvedOptions.map((o) => o.optionId).sort().join('+');
    onAddConfigured({
      dish,
      quantity,
      selectedOptions: resolvedOptions.map(({ groupTitle, label, priceDelta }) => ({
        groupTitle,
        label,
        priceDelta,
      })),
      optionKey: `${dish.id}|${optionKey}|${cleanNote.toLowerCase()}`,
      note: cleanNote,
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {dish && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-black/74 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="bg-[#141518] w-full max-w-[680px] max-h-[92vh] flex flex-col border border-white/12 sm:rounded-xl overflow-hidden shadow-[0_32px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="relative">
              {dish.image ? (
                <div className="aspect-[16/10] w-full bg-[#1A1C21] overflow-hidden">
                  <ResilientImage
                    src={dish.image}
                    alt={dish.imageAlt ?? dish.name}
                    fallbackTitle={dish.name}
                    className="w-full h-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141518] to-transparent pointer-events-none"
                  />
                </div>
              ) : (
                <div className="px-6 sm:px-8 pt-7 pb-4 bg-[#101114] border-b border-white/[0.08]">
                  <p className="text-[12px] text-[#8C8880] tabular-nums">
                    {CATEGORY_LABELS[dish.category]} · {dish.weight} · ~{dish.prepMinutes} мин
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть окно блюда"
                className="absolute top-3.5 right-3.5 w-10 h-10 bg-[#0C0D0F]/80 hover:bg-[#0C0D0F] backdrop-blur-md border border-white/15 text-[#F4F1EC] inline-flex items-center justify-center rounded-full transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8 overflow-y-auto flex-1 space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-[#8C8880] tabular-nums">
                  <span>{CATEGORY_LABELS[dish.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dish.weight}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dish.kcal} ккал</span>
                  {dish.dietary.map((tag) => (
                    <span key={tag} className="inline-flex items-center gap-2">
                      <span aria-hidden="true">·</span>
                      <span className="text-[#C8A97E]">{DIETARY_LABELS[tag]}</span>
                    </span>
                  ))}
                </div>

                <h3
                  id="dish-modal-title"
                  className="mt-2 font-serif font-normal text-[30px] sm:text-[36px] leading-[1.1] text-[#F4F1EC]"
                >
                  {dish.name}
                </h3>

                <p className="mt-3 text-[15px] leading-[1.68] text-[#B2AEA6]">
                  {dish.shortDescription}
                </p>

                <p className="mt-3 text-[13px] leading-[1.65] text-[#8C8880]">
                  <span className="text-[#E4CFAF] font-medium">Состав: </span>
                  {dish.ingredients}
                </p>
              </div>

              {(dish.modifierGroups ?? []).map((group) => {
                const chosen = selectedByGroup[group.id] ?? [];
                return (
                  <fieldset key={group.id} className="pt-5 border-t border-white/[0.08]">
                    <legend className="flex items-baseline justify-between w-full mb-3">
                      <span className="text-[14px] font-medium text-[#F4F1EC]">{group.title}</span>
                      <span className="text-[12px] text-[#8C8880]">
                        {group.required ? 'Обязательно' : 'По желанию'}
                      </span>
                    </legend>
                    <div className="space-y-2">
                      {group.options.map((option) => {
                        const checked = chosen.includes(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => toggleOption(group.id, option.id, group.multiple)}
                            aria-pressed={checked}
                            className={`w-full min-h-[44px] px-4 py-2.5 border rounded-lg flex items-center justify-between gap-4 text-left text-[14px] transition-colors ${
                              checked
                                ? 'border-[#C8A97E] bg-[#231F19] text-[#F4F1EC]'
                                : 'border-white/10 bg-[#0F1013] text-[#B2AEA6] hover:border-white/25 hover:text-[#F4F1EC]'
                            }`}
                          >
                            <span className="font-medium">{option.label}</span>
                            <span
                              className={`text-[13px] tabular-nums whitespace-nowrap ${
                                checked ? 'text-[#E4CFAF]' : 'text-[#8C8880]'
                              }`}
                            >
                              {option.priceDelta > 0
                                ? `+${formatTenge(option.priceDelta)}`
                                : 'Включено'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}

              <label className="block pt-5 border-t border-white/[0.08]">
                <span className="block text-[13px] font-medium text-[#F4F1EC] mb-2">
                  Комментарий кухне
                </span>
                <input
                  type="text"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Например, без кинзы или соус отдельно"
                  className="w-full min-h-[44px] px-4 py-2 bg-[#0F1013] border border-white/12 focus:border-[#C8A97E] rounded-lg text-[14px] text-[#F4F1EC] placeholder:text-[#66635D] focus:outline-none"
                />
              </label>
            </div>

            <div className="px-6 sm:px-8 py-4 bg-[#101114] border-t border-white/10 flex items-center gap-4">
              <div className="inline-flex items-center bg-[#181A1F] border border-white/12 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Уменьшить количество"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#F4F1EC] hover:bg-white/10 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="min-w-[32px] text-center text-[14px] font-medium text-[#F4F1EC] tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                  aria-label="Увеличить количество"
                  className="w-11 h-11 inline-flex items-center justify-center text-[#F4F1EC] hover:bg-white/10 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                className="flex-1 min-h-[46px] px-6 py-2.5 bg-[#C8A97E] hover:bg-[#D8BC95] text-[#0C0D0F] text-[14px] font-semibold rounded-lg transition-colors tabular-nums whitespace-nowrap"
              >
                Добавить · {formatTenge(unitPrice * quantity)}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
