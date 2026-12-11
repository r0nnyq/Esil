import aboutHearthImg from '../assets/images/about_open_hearth_1796979558874.jpg';
import dishBaursakSorpaImg from '../assets/images/dish_baursak_sorpa_1796975572663.jpg';
import dishBeshbarmakImg from '../assets/images/dish_beshbarmak_modern_1796975570202.jpg';
import dishLambRackImg from '../assets/images/dish_lamb_rack_1796975571724.jpg';
import dishStracciatellaImg from '../assets/images/dish_stracciatella_tomatoes_1796975574488.jpg';
import dishTaryMedovikImg from '../assets/images/dish_tary_medovik_1796975573426.jpg';
import heroAstanaImg from '../assets/images/hero_astana_dining_1796975572762.jpg';
import {
  DeliveryZone,
  DietaryTag,
  DiningTable,
  Dish,
  FulfillmentMode,
  HallZoneId,
  MenuCategory,
  OrderStage,
  PaymentMethod,
} from '../types/restaurant';

export const RESTAURANT_INFO = {
  brand: 'ESIL',
  city: 'Астана',
  address: 'пр. Мәңгілік Ел, 42/1',
  district: 'район Есиль, левый берег',
  postalCode: '010000',
  hours: 'Ежедневно 12:00–00:00',
  deliveryHours: 'Доставка до 23:15',
  phone: '+7 (7172) 58-42-10',
  mobile: '+7 701 584 21 00',
  email: 'hello@esil-astana.kz',
  chef: 'Ануар Сейткалиев',
  pickupDiscountRate: 0.1,
} as const;

export const HERO_IMAGE = {
  src: heroAstanaImg,
  alt: 'Вечерний зал ресторана ESIL в Астане с панорамным видом на реку Есиль и левый берег',
};

export const ABOUT_HEARTH_IMAGE = {
  src: aboutHearthImg,
  alt: 'Открытый очаг и базальтовая стойка кухни ресторана ESIL в Астане с тёплым светом углей',
};

export const CATEGORY_LABELS: Record<MenuCategory, string> = {
  [MenuCategory.ALL]: 'Все меню',
  [MenuCategory.MAINS]: 'Горячее',
  [MenuCategory.STARTERS]: 'Закуски',
  [MenuCategory.SOUPS_BAKERY]: 'Супы и выпечка',
  [MenuCategory.DESSERTS]: 'Десерты',
  [MenuCategory.DRINKS]: 'Напитки',
};

export const ORDERED_CATEGORIES: Exclude<MenuCategory, MenuCategory.ALL>[] = [
  MenuCategory.MAINS,
  MenuCategory.STARTERS,
  MenuCategory.SOUPS_BAKERY,
  MenuCategory.DESSERTS,
  MenuCategory.DRINKS,
];

export const DIETARY_LABELS: Record<DietaryTag, string> = {
  [DietaryTag.CHEF]: 'От шефа',
  [DietaryTag.VEGETARIAN]: 'Вегетарианское',
  [DietaryTag.GLUTEN_FREE]: 'Без глютена',
};

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  [PaymentMethod.KASPI]: 'Kaspi Pay при получении',
  [PaymentMethod.CARD]: 'Картой курьеру',
  [PaymentMethod.CASH]: 'Наличными',
};

export const ORDER_STAGE_ORDER: OrderStage[] = [
  OrderStage.CONFIRMED,
  OrderStage.PREPARING,
  OrderStage.COURIER,
  OrderStage.DELIVERED,
];

export const ORDER_STAGE_LABELS: Record<
  OrderStage,
  { title: string; pickupTitle: string; hint: string; pickupHint: string }
> = {
  [OrderStage.CONFIRMED]: {
    title: 'Принят',
    pickupTitle: 'Принят',
    hint: 'Заказ подтверждён и отправлен на кухню.',
    pickupHint: 'Заказ подтверждён, повара приступают к сборке.',
  },
  [OrderStage.PREPARING]: {
    title: 'Готовится',
    pickupTitle: 'Готовится',
    hint: 'Блюда готовятся на открытом очаге и упаковываются в термобоксы.',
    pickupHint: 'Блюда готовятся к вашему приходу на пр. Мәңгілік Ел, 42/1.',
  },
  [OrderStage.COURIER]: {
    title: 'У курьера',
    pickupTitle: 'Готов к выдаче',
    hint: 'Курьер уже в пути по выбранному адресу в Астане.',
    pickupHint: 'Заказ ждёт вас на стойке ресепшн ресторана.',
  },
  [OrderStage.DELIVERED]: {
    title: 'Доставлен',
    pickupTitle: 'Выдан',
    hint: 'Заказ вручён. Приятного аппетита.',
    pickupHint: 'Заказ получен. Будем рады видеть вас снова.',
  },
};

export const MENU_DISHES: Dish[] = [
  {
    id: 'beshbarmak-modern',
    name: 'Бешбармак с томлёной говядиной и казы',
    category: MenuCategory.MAINS,
    price: 7900,
    weight: '360 г',
    kcal: 640,
    prepMinutes: 25,
    shortDescription:
      'Тонкое домашнее тесто ручной раскатки, говяжье ребро 12-часового томления, подкопчённый казы и обожжённый шалот.',
    ingredients:
      'Говядина акмолинская, казы ручной набивки, пшеничное тесто на фермерских яйцах, лук-шалот, луковый туздык, зелёное масло шнитт-лука, чёрный перец кампот.',
    image: dishBeshbarmakImg,
    imageAlt: 'Современная подача бешбармака с томлёной говядиной, казы и зелёным маслом',
    featuredTier: 'primary',
    dietary: [DietaryTag.CHEF],
    modifierGroups: [
      {
        id: 'tuzdyk',
        title: 'Подача соуса и бульона',
        required: true,
        multiple: false,
        options: [
          { id: 'classic', label: 'Классический туздык отдельно', priceDelta: 0 },
          { id: 'sorpa-cup', label: 'С чашкой ароматной сорпы (200 мл)', priceDelta: 950 },
        ],
      },
      {
        id: 'extras',
        title: 'Дополнительно к блюду',
        required: false,
        multiple: true,
        options: [
          { id: 'extra-qazy', label: 'Дополнительная порция казы (60 г)', priceDelta: 1900 },
          { id: 'baursak-mini', label: 'Тёплые баурсаки (4 шт.)', priceDelta: 1100 },
        ],
      },
    ],
  },
  {
    id: 'lamb-rack-fire',
    name: 'Каре степного ягнёнка на берёзовых углях',
    category: MenuCategory.MAINS,
    price: 11800,
    weight: '310 г',
    kcal: 580,
    prepMinutes: 28,
    shortDescription:
      'Корейка молодого ягнёнка в корочке из дикого тимьяна, шелковистое пюре из печёного баклажана и соус жу с гранатом.',
    ingredients:
      'Каре фермерского ягнёнка, печёный на углях баклажан, тахини, молодая глазированная морковь, гранатовый демиглас, тимьян, оливковое масло первого отжима.',
    image: dishLambRackImg,
    imageAlt: 'Каре ягнёнка с пюре из печёного баклажана, мини-морковью и гранатовым соусом',
    featuredTier: 'primary',
    dietary: [DietaryTag.CHEF, DietaryTag.GLUTEN_FREE],
    modifierGroups: [
      {
        id: 'doneness',
        title: 'Степень прожарки',
        required: true,
        multiple: false,
        options: [
          { id: 'medium-rare', label: 'Medium Rare', priceDelta: 0 },
          { id: 'medium', label: 'Medium (рекомендуем)', priceDelta: 0 },
          { id: 'medium-well', label: 'Medium Well', priceDelta: 0 },
        ],
      },
      {
        id: 'sauce',
        title: 'Дополнительный соус',
        required: false,
        multiple: true,
        options: [
          { id: 'pepper-jus', label: 'Перечный соус жу', priceDelta: 850 },
          { id: 'adjika', label: 'Домашняя копчёная аджика', priceDelta: 700 },
        ],
      },
    ],
  },
  {
    id: 'stracciatella-tomatoes',
    name: 'Копчёная страчателла с сезонными томатами',
    category: MenuCategory.STARTERS,
    price: 5400,
    weight: '240 г',
    kcal: 360,
    prepMinutes: 12,
    shortDescription:
      'Сливочная страчателла местной сыроварни, очищенные разноцветные томаты, хрустящая зелёная гречка и базиликовое масло.',
    ingredients:
      'Фермерская страчателла холодного копчения, томаты узбекские и жёлтые, воздушная жареная гречка, выдержанный медовый бальзамик, зелёное масло базилика, морская соль.',
    image: dishStracciatellaImg,
    imageAlt: 'Копчёная страчателла с разноцветными томатами, хрустящей гречкой и базиликовым маслом',
    featuredTier: 'primary',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
    modifierGroups: [
      {
        id: 'bread',
        title: 'Дополнительно',
        required: false,
        multiple: true,
        options: [
          { id: 'tartine', label: 'Тёплый хлеб тартин на закваске', priceDelta: 800 },
        ],
      },
    ],
  },
  {
    id: 'baursak-sorpa',
    name: 'Баурсаки и янтарная сорпа из баранины',
    category: MenuCategory.SOUPS_BAKERY,
    price: 4600,
    weight: '380 мл / 160 г',
    kcal: 510,
    prepMinutes: 15,
    shortDescription:
      'Пышные горячие баурсаки из печи и прозрачный насыщенный бульон на бараньей лопатке со свежим укропом и зелёным луком.',
    ingredients:
      'Бульон из степной баранины, мякоть томлёной баранины, зелёный лук, укроп, душистый перец, пшеничная мука высшего сорта, домашний кефир, топлёное сливочное масло.',
    image: dishBaursakSorpaImg,
    imageAlt: 'Свежие золотистые баурсаки на льняной салфетке и янтарная сорпа в тёмной керамической пиале',
    featuredTier: 'secondary',
    dietary: [DietaryTag.CHEF],
    modifierGroups: [
      {
        id: 'serving',
        title: 'Дополнение к баурсакам',
        required: false,
        multiple: true,
        options: [
          { id: 'qaimaq', label: 'Домашний взбитый каймак (60 г)', priceDelta: 750 },
          { id: 'irimshik', label: 'Мусс из копчёного иримшика (60 г)', priceDelta: 900 },
        ],
      },
    ],
  },
  {
    id: 'tary-medovik',
    name: 'Гречишный медовик с жареным тары и каймаком',
    category: MenuCategory.DESSERTS,
    price: 3800,
    weight: '155 г',
    kcal: 420,
    prepMinutes: 10,
    shortDescription:
      'Тонкие коржи на алтайском гречишном мёде, крошка карамелизованного пшена тары, нежный крем-каймак и кедровый орех.',
    ingredients:
      'Гречишный мёд, обжаренное пшено тары, свежий фермерский каймак, сметана 30%, кедровые орехи, хрустящий медовый тюиль.',
    image: dishTaryMedovikImg,
    imageAlt: 'Слоёный гречишный медовик с посыпкой из тары, кремом каймак и медовым тюилем',
    featuredTier: 'secondary',
    dietary: [DietaryTag.CHEF, DietaryTag.VEGETARIAN],
  },
  // Broadsheet menu dishes
  {
    id: 'ribeye-kostanay',
    name: 'Стейк рибай зернового откорма',
    category: MenuCategory.MAINS,
    price: 15900,
    weight: '300 г',
    kcal: 710,
    prepMinutes: 26,
    shortDescription:
      'Мраморная говядина сухого вызревания 21 дня, печёный чеснок конфи и хлопья морской соли.',
    ingredients:
      'Говядина зернового откорма (Костанай), чеснок конфи, сливочное масло с розмарином, морская соль Maldon.',
    dietary: [DietaryTag.GLUTEN_FREE],
    modifierGroups: [
      {
        id: 'doneness',
        title: 'Степень прожарки',
        required: true,
        multiple: false,
        options: [
          { id: 'medium-rare', label: 'Medium Rare', priceDelta: 0 },
          { id: 'medium', label: 'Medium (рекомендуем)', priceDelta: 0 },
          { id: 'medium-well', label: 'Medium Well', priceDelta: 0 },
        ],
      },
      {
        id: 'side',
        title: 'Гарнир на выбор',
        required: false,
        multiple: true,
        options: [
          { id: 'mash', label: 'Трюфельное картофельное пюре', priceDelta: 1900 },
          { id: 'asparagus', label: 'Зелёная спаржа на гриле', priceDelta: 2400 },
        ],
      },
    ],
  },
  {
    id: 'caspian-sturgeon',
    name: 'Филе каспийского осетра с шафрановым велюте',
    category: MenuCategory.MAINS,
    price: 12400,
    weight: '270 г',
    kcal: 460,
    prepMinutes: 24,
    shortDescription:
      'Нежное филе на пару из берёзового дыма, молодой запечённый фенхель, шпинат и сливочный соус с шафраном.',
    ingredients:
      'Осётр каспийский, фенхель, бэби-шпинат, сливки, белое вино безалкогольной редукции, шафран, лимонная цедра.',
    dietary: [DietaryTag.CHEF, DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'kuyrdak-veal',
    name: 'Куырдак из молочной телятины с печёным картофелем',
    category: MenuCategory.MAINS,
    price: 7200,
    weight: '340 г',
    kcal: 590,
    prepMinutes: 22,
    shortDescription:
      'Томлёная вырезка и деликатесная печень телёнка со сладким луком, бэби-картофелем и кинзой.',
    ingredients:
      'Телячья вырезка, печень телячья, картофель бэби, красный и белый лук, зира, чеснок, свежая кинза.',
    dietary: [DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'manty-pumpkin',
    name: 'Манты с мускатной тыквой, шалфеем и муссом из курта',
    category: MenuCategory.MAINS,
    price: 4900,
    weight: '290 г',
    kcal: 410,
    prepMinutes: 20,
    shortDescription:
      'Пять тонких ручных мантов на пару с карамелизованной тыквой, коричневым маслом и лёгким солёным муссом.',
    ingredients:
      'Мускатная тыква, лук-шалот, тесто ручной лепки, топлёное масло нуазет, хрустящий шалфей, сливки, молодой курт.',
    dietary: [DietaryTag.VEGETARIAN],
  },
  {
    id: 'horsemeat-tartare',
    name: 'Тартар из вырезки конины с копчёным желтком',
    category: MenuCategory.STARTERS,
    price: 6300,
    weight: '190 г',
    kcal: 340,
    prepMinutes: 14,
    shortDescription:
      'Мелко рубленная охлаждённая вырезка, маринованные черемша и каперсы, крем из хрена и тёплый бриошь.',
    ingredients:
      'Вырезка конины, перепелиный желток, каперсы, маринованный огурец, лук-шалот, соус ворчестер, поджаренный бриошь.',
    dietary: [DietaryTag.CHEF],
  },
  {
    id: 'beetroot-qurt-salad',
    name: 'Салат с запечённой свёклой, пеканом и стружкой курта',
    category: MenuCategory.STARTERS,
    price: 4200,
    weight: '220 г',
    kcal: 295,
    prepMinutes: 12,
    shortDescription:
      'Томлёная в соли свёкла, листья мангольда, пряный орех пекан, медово-горчичная заправка и выдержанный курт.',
    ingredients:
      'Свёкла запечённая, микс мангольда и рукколы, карамелизованный пекан, вяленая вишня, выдержанный курт, дижонская заправка.',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'pumpkin-veloute',
    name: 'Крем-суп из запечённой тыквы с тыквенным маслом',
    category: MenuCategory.SOUPS_BAKERY,
    price: 3600,
    weight: '320 мл',
    kcal: 280,
    prepMinutes: 14,
    shortDescription:
      'Бархатный суп на овощном бульоне с кокосовыми сливками, поджаренными семечками и щепоткой копчёной паприки.',
    ingredients:
      'Тыква баттернат, печёная морковь, кокосовое молоко, корень имбиря, нерафинированное тыквенное масло, семена тыквы.',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'seabuckthorn-pavlova',
    name: 'Павлова с алтайской облепихой и ванильным кремом',
    category: MenuCategory.DESSERTS,
    price: 3500,
    weight: '140 г',
    kcal: 315,
    prepMinutes: 10,
    shortDescription:
      'Хрустящая меренга с мягкой сердцевиной, курд из свежей облепихи и воздушный крем дипломат на мадагаскарской ванили.',
    ingredients:
      'Белковая меренга, свежая облепиха, крем маскарпоне, стручковая ваниль, цедра апельсина, листья мяты.',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'tary-bergamot-tea',
    name: 'Авторский чай с тары, бергамотом и сливками',
    category: MenuCategory.DRINKS,
    price: 2600,
    weight: '450 мл',
    kcal: 140,
    prepMinutes: 8,
    shortDescription:
      'Согревающий крепкий чёрный чай эрл грей с томлёным жареным пшеном тары и тёплыми молочными сливками.',
    ingredients:
      'Листовой чёрный чай с маслом бергамота, обжаренное пшено тары, сливки 20%, щепотка тростникового сахара.',
    dietary: [DietaryTag.CHEF, DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
    modifierGroups: [
      {
        id: 'milk',
        title: 'Молочная основа',
        required: true,
        multiple: false,
        options: [
          { id: 'classic-cream', label: 'Классические сливки', priceDelta: 0 },
          { id: 'oat', label: 'Овсяное молоко', priceDelta: 350 },
          { id: 'no-milk', label: 'Без молока', priceDelta: 0 },
        ],
      },
    ],
  },
  {
    id: 'ayran-tarragon',
    name: 'Домашний айран с тархуном и свежим огурцом',
    category: MenuCategory.DRINKS,
    price: 1800,
    weight: '330 мл',
    kcal: 115,
    prepMinutes: 5,
    shortDescription:
      'Освежающий кисломолочный напиток на горной минеральной воде с листьями эстрагона и зелёным огурцом.',
    ingredients:
      'Фермерский айран, минеральная вода, свежий эстрагон, огурец, щепотка морской соли.',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
  },
  {
    id: 'aport-rosemary-lemonade',
    name: 'Лимонад апорт, розмарин и белый виноград',
    category: MenuCategory.DRINKS,
    price: 2100,
    weight: '350 мл',
    kcal: 95,
    prepMinutes: 5,
    shortDescription:
      'Чистый газированный кордиал из алматинских яблок апорт с лёгкой хвойной нотой свежего розмарина.',
    ingredients:
      'Свежевыжатый сок яблока апорт, осветлённый виноградный сок, розмарин, сок лимона, газированная вода.',
    dietary: [DietaryTag.VEGETARIAN, DietaryTag.GLUTEN_FREE],
  },
];

export const DELIVERY_ZONES: DeliveryZone[] = [
  {
    id: 'esil-nura',
    name: 'Есиль и Нура',
    areaNote: 'Левый берег, EXPO, Хан Шатыр, Зелёный квартал',
    etaLabel: '40–50 мин',
    fee: 1200,
    freeFrom: 18000,
    mode: FulfillmentMode.DELIVERY,
  },
  {
    id: 'almaty',
    name: 'Район Алматы',
    areaNote: 'Правый берег, Триатлон парк, пр. Тәуелсіздік',
    etaLabel: '50–60 мин',
    fee: 1500,
    freeFrom: 22000,
    mode: FulfillmentMode.DELIVERY,
  },
  {
    id: 'saryarka-baikonur',
    name: 'Сарыарка и Байконур',
    areaNote: 'Центральная набережная, пр. Республики, Самал',
    etaLabel: '50–65 мин',
    fee: 1500,
    freeFrom: 22000,
    mode: FulfillmentMode.DELIVERY,
  },
  {
    id: 'pickup',
    name: 'Самовывоз',
    areaNote: 'пр. Мәңгілік Ел, 42/1 · скидка 10% на всё меню',
    etaLabel: '20–25 мин',
    fee: 0,
    freeFrom: 0,
    mode: FulfillmentMode.PICKUP,
  },
];

export const PROMO_CODES: Record<
  string,
  { label: string; type: 'percent' | 'free_delivery'; value: number }
> = {
  ESIL10: { label: 'Скидка 10% по промокоду ESIL10', type: 'percent', value: 0.1 },
  ASTANA: { label: 'Бесплатная доставка по промокоду ASTANA', type: 'free_delivery', value: 0 },
};

export const HALL_ZONES: Record<HallZoneId, { name: string; description: string }> = {
  [HallZoneId.PANORAMA]: {
    name: 'Панорама Есиль',
    description: 'Столы вдоль витражного остекления с видом на реку и огни левого берега.',
  },
  [HallZoneId.MAIN]: {
    name: 'Основной зал',
    description: 'Спокойная центральная посадка с мягким светом и комфортным расстоянием между столами.',
  },
  [HallZoneId.HEARTH]: {
    name: 'Открытый очаг',
    description: 'Живая атмосфера у открытой кухни и угольного гриля.',
  },
  [HallZoneId.PRIVATE]: {
    name: 'Камерный кабинет',
    description: 'Уединённая комната за тонированным стеклом для делового ужина или праздника.',
  },
};

export const DINING_TABLES: DiningTable[] = [
  // Panorama window row (left edge along Esil riverfront view)
  { id: 't1', number: 1, zone: HallZoneId.PANORAMA, seats: 2, feature: 'У панорамного окна · тихий свет', shape: 'round', x: 92, y: 82, width: 56, height: 56 },
  { id: 't2', number: 2, zone: HallZoneId.PANORAMA, seats: 4, feature: 'Прямой вид на набережную Есиль', shape: 'rect', x: 80, y: 168, width: 80, height: 52 },
  { id: 't3', number: 3, zone: HallZoneId.PANORAMA, seats: 4, feature: 'Панорама на Байтерек и Акорду', shape: 'rect', x: 80, y: 254, width: 80, height: 52 },
  { id: 't4', number: 4, zone: HallZoneId.PANORAMA, seats: 2, feature: 'Камерный угловой стол у стекла', shape: 'round', x: 92, y: 338, width: 56, height: 56 },
  // Central main hall
  { id: 't5', number: 5, zone: HallZoneId.MAIN, seats: 4, feature: 'Мягкая посадка в центре зала', shape: 'rect', x: 242, y: 110, width: 88, height: 54 },
  { id: 't6', number: 6, zone: HallZoneId.MAIN, seats: 6, feature: 'Большой стол из копчёного дуба', shape: 'long', x: 232, y: 206, width: 108, height: 62 },
  { id: 't7', number: 7, zone: HallZoneId.MAIN, seats: 4, feature: 'Глубокие кресла, комфортная акустика', shape: 'rect', x: 242, y: 308, width: 88, height: 54 },
  { id: 't8', number: 8, zone: HallZoneId.MAIN, seats: 2, feature: 'Уединённая посадка для двоих', shape: 'round', x: 372, y: 209, width: 56, height: 56 },
  // Near open hearth (right edge)
  { id: 't9', number: 9, zone: HallZoneId.HEARTH, seats: 2, feature: 'Напротив живого огня и гриля', shape: 'round', x: 468, y: 184, width: 56, height: 56 },
  { id: 't10', number: 10, zone: HallZoneId.HEARTH, seats: 4, feature: 'Вид на работу кухни шефа', shape: 'rect', x: 456, y: 266, width: 80, height: 52 },
  { id: 't11', number: 11, zone: HallZoneId.HEARTH, seats: 2, feature: 'Тёплый вечерний диван у очага', shape: 'round', x: 468, y: 344, width: 56, height: 56 },
  // Private glass dining room (top right corner)
  { id: 't12', number: 12, zone: HallZoneId.PRIVATE, seats: 10, feature: 'Отдельный зал за тонированным стеклом', shape: 'long', x: 434, y: 72, width: 132, height: 60 },
];

export const BOOKING_TIME_SLOTS = [
  '12:30',
  '14:00',
  '16:00',
  '18:00',
  '19:30',
  '21:00',
  '22:00',
];

export const BOOKING_OCCASIONS = [
  'Обычный ужин',
  'Деловая встреча',
  'День рождения',
  'Романтический вечер',
];

export const DELIVERY_TIME_OPTIONS = [
  'Как можно скорее',
  'Через 1,5 часа',
  'Сегодня к 19:00',
  'Сегодня к 20:30',
  'Сегодня к 22:00',
];

export const GUEST_REVIEWS = [
  {
    id: 'r1',
    quote:
      '«Заказывали ужин для партнёров из Алматы в камерный кабинет. Подача бешбармака и каре ягнёнка — без лишней театральности, с чистым вкусом и точным сервисом.»',
    author: 'Дамир Касымов',
    role: 'Управляющий партнёр, Astana Advisory Group',
  },
  {
    id: 'r2',
    quote:
      '«Редкий случай для Астаны, когда доставка приезжает такой же горячей, как из-под ножа: сорпа в плотном термоконтейнере, туздык отдельно, баурсаки остаются воздушными.»',
    author: 'Айгерим Нурпеисова',
    role: 'Архитектор, район Есиль',
  },
];

export function formatTenge(amount: number): string {
  return `${Math.round(amount).toLocaleString('ru-RU')} ₸`;
}

export function getTodayIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getMaxBookingDateIso(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export interface DateStripItem {
  iso: string;
  weekday: string;
  dayNumber: string;
  monthShort: string;
  isToday: boolean;
}

export function getUpcomingDates(count = 7): DateStripItem[] {
  const result: DateStripItem[] = [];
  const base = new Date();
  for (let i = 0; i < count; i += 1) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const rawWeekday = d.toLocaleDateString('ru-RU', { weekday: 'short' }).replace('.', '');
    const weekday =
      i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : rawWeekday.charAt(0).toUpperCase() + rawWeekday.slice(1);
    const monthShort = d.toLocaleDateString('ru-RU', { month: 'short' }).replace('.', '');
    result.push({
      iso: `${year}-${month}-${day}`,
      weekday,
      dayNumber: String(d.getDate()),
      monthShort,
      isToday: i === 0,
    });
  }
  return result;
}

export function formatDateRu(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
  });
}

export function isTableInitiallyBooked(tableId: string, date: string, time: string): boolean {
  const seed = `${tableId}|${date}|${time}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  const peakEvening = time === '19:30' || time === '21:00';
  return hash % (peakEvening ? 4 : 6) === 0;
}

export function formatKzPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (!digits) return '';
  let normalized = digits;
  if (normalized.startsWith('8')) {
    normalized = `7${normalized.slice(1)}`;
  } else if (!normalized.startsWith('7')) {
    normalized = `7${normalized}`;
  }
  normalized = normalized.slice(0, 11);
  const rest = normalized.slice(1);
  let result = '+7';
  if (rest.length > 0) result += ` (${rest.slice(0, 3)}`;
  if (rest.length >= 3) result += ')';
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`;
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`;
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`;
  return result;
}

export function isValidKzPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length === 11 && digits.startsWith('7');
}

export function generateCode(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}
