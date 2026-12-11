export enum MenuCategory {
  ALL = 'all',
  MAINS = 'mains',
  STARTERS = 'starters',
  SOUPS_BAKERY = 'soups_bakery',
  DESSERTS = 'desserts',
  DRINKS = 'drinks',
}

export enum DietaryTag {
  CHEF = 'chef',
  VEGETARIAN = 'vegetarian',
  GLUTEN_FREE = 'gluten_free',
}

export enum FulfillmentMode {
  DELIVERY = 'delivery',
  PICKUP = 'pickup',
}

export enum PaymentMethod {
  KASPI = 'kaspi',
  CARD = 'card',
  CASH = 'cash',
}

export enum OrderStage {
  CONFIRMED = 'confirmed',
  PREPARING = 'preparing',
  COURIER = 'courier',
  DELIVERED = 'delivered',
}

export enum HallZoneId {
  PANORAMA = 'panorama',
  MAIN = 'main',
  HEARTH = 'hearth',
  PRIVATE = 'private',
}

export interface DishModifierOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface DishModifierGroup {
  id: string;
  title: string;
  required: boolean;
  multiple: boolean;
  options: DishModifierOption[];
}

export interface Dish {
  id: string;
  name: string;
  category: Exclude<MenuCategory, MenuCategory.ALL>;
  price: number;
  weight: string;
  kcal: number;
  prepMinutes: number;
  shortDescription: string;
  ingredients: string;
  image?: string;
  imageAlt?: string;
  featuredTier?: 'primary' | 'secondary';
  dietary: DietaryTag[];
  modifierGroups?: DishModifierGroup[];
}

export interface CartItem {
  key: string;
  dishId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  weight: string;
  image?: string;
  selectedOptions: {
    groupTitle: string;
    label: string;
    priceDelta: number;
  }[];
  note?: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  areaNote: string;
  etaLabel: string;
  fee: number;
  freeFrom: number;
  mode: FulfillmentMode;
}

export interface DiningTable {
  id: string;
  number: number;
  zone: HallZoneId;
  seats: number;
  feature: string;
  shape: 'rect' | 'round' | 'long';
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ReservationDraft {
  date: string;
  time: string;
  guests: number;
}

export interface Reservation {
  id: string;
  code: string;
  date: string;
  time: string;
  guests: number;
  tableId: string;
  tableNumber: number;
  zoneName: string;
  guestName: string;
  phone: string;
  occasion: string;
  comment: string;
  status: 'active' | 'cancelled';
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  code: string;
  mode: FulfillmentMode;
  zoneName: string;
  etaLabel: string;
  deliveryTimeLabel: string;
  addressLine: string;
  customerName: string;
  phone: string;
  paymentMethod: PaymentMethod;
  cutlery: number;
  comment: string;
  promoCode?: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  stage: OrderStage;
  createdAt: string;
}
