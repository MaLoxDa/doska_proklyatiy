export const site = {
  name: "Доска проклятий",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://doska.localhost",
  description:
    "Доска проклятий — площадка, где можно выбрать ритуал, консультацию или амулет и обсудить запрос с мастером в переписке.",
  email: "help@doska.localhost",
} as const;

export type ServiceCategory = "Ритуалы" | "Консультации" | "Амулеты";

export type Service = {
  slug: string;
  title: string;
  short: string;
  category: ServiceCategory;
  format: string;
  term: string;
  price: string;
  about: string;
  needs: string;
  masterSlug: string;
};

export type Master = {
  slug: string;
  name: string;
  specialization: string;
  description: string;
  quote: string;
  rating: number;
  experience: number;
  price: string;
  category: "Ритуалы" | "Консультации";
};

export const services: Service[] = [
  {
    slug: "lyubovnaya-magiya",
    title: "Любовная магия",
    short: "Отношения и примирение",
    category: "Ритуалы",
    format: "Онлайн, в переписке",
    term: "После обсуждения запроса",
    price: "от 3 000 ₽",
    about:
      "Работа с отношениями: примирение после ссоры, возврат интереса, разбор повторяющихся сценариев. Мастер сначала уточняет ситуацию и говорит, какой обряд подходит, а от какого лучше отказаться.",
    needs:
      "Кратко опишите ситуацию и укажите, как с вами связаться. Фотографии и другие материалы можно отправить мастеру позже.",
    masterSlug: "elena",
  },
  {
    slug: "denezhnye-ritualy",
    title: "Денежные ритуалы",
    short: "Денежные вопросы и благополучие",
    category: "Ритуалы",
    format: "Онлайн, в переписке",
    term: "После обсуждения запроса",
    price: "от 2 500 ₽",
    about:
      "Ритуалы на деньги и работу: долги, поиск источника дохода, страх потерять стабильность. Мастер объясняет, что входит в обряд, сколько он длится и что нужно делать самостоятельно.",
    needs:
      "Опишите, что происходит с деньгами и работой сейчас, и какой результат вы считаете реалистичным. Мастер предложит формат и сроки.",
    masterSlug: "elena",
  },
  {
    slug: "zashchitnye-obryady",
    title: "Защитные обряды",
    short: "Защитные практики и обереги",
    category: "Ритуалы",
    format: "Онлайн, в переписке",
    term: "После обсуждения запроса",
    price: "от 2 000 ₽",
    about:
      "Личная консультация по защитным практикам и оберегам. Мастер уточнит ситуацию и расскажет, как проходит работа, какие материалы понадобятся и как понять, что защита действует.",
    needs:
      "Кратко опишите ситуацию и укажите, как с вами связаться. Фотографии и другие материалы можно отправить мастеру позже.",
    masterSlug: "aleksey",
  },
  {
    slug: "snyatie-proklyatiy",
    title: "Снятие проклятий",
    short: "Диагностика и очищение",
    category: "Ритуалы",
    format: "Онлайн, в переписке и по видеосвязи",
    term: "От трёх дней",
    price: "от 5 000 ₽",
    about:
      "Диагностика состояния и очищение. Работа начинается с разбора: мастер проверяет запрос, объясняет, нужна ли чистка вообще, и только потом предлагает обряд.",
    needs:
      "Расскажите, что изменилось в жизни и когда вы это заметили. Если уже обращались к другим мастерам, укажите, чем закончилась работа.",
    masterSlug: "aleksey",
  },
  {
    slug: "konsultaciya-po-taro",
    title: "Консультация по Таро",
    short: "Личный разбор и прогноз",
    category: "Консультации",
    format: "Онлайн, в переписке",
    term: "В течение двух дней",
    price: "от 1 500 ₽",
    about:
      "Разбор одной темы: отношения, работа, выбор. Мастер раскладывает карты, объясняет значения и отвечает на вопросы по раскладу. Это консультация, а не предсказание судьбы.",
    needs:
      "Сформулируйте один конкретный вопрос и укажите, какие решения вы уже рассматривали. Так разбор будет точнее.",
    masterSlug: "mariya",
  },
  {
    slug: "amulet-obereg",
    title: "Амулет-оберег",
    short: "Индивидуальный оберег",
    category: "Амулеты",
    format: "Изготовление и доставка",
    term: "От пяти дней",
    price: "от 2 500 ₽",
    about:
      "Индивидуальный амулет под ваш запрос: материал, символ и способ ношения обсуждаются заранее. Мастер присылает фото готовой работы и рекомендации по обращению с оберегом.",
    needs:
      "Опишите, от чего должен защищать амулет, и есть ли аллергия на материалы. Доставку обсуждает мастер.",
    masterSlug: "aleksey",
  },
];

export const masters: Master[] = [
  {
    slug: "mariya",
    name: "Мария",
    specialization: "Таро и личные консультации",
    description: "Помогает разобраться в отношениях и личных вопросах",
    quote:
      "«Помогаю разобраться в отношениях, личных вопросах и жизненных ситуациях. Работаю с картами Таро и нумерологией.»",
    rating: 4.9,
    experience: 8,
    price: "от 2 500 ₽",
    category: "Консультации",
  },
  {
    slug: "aleksey",
    name: "Алексей",
    specialization: "Защитные практики",
    description: "Работает с оберегами и защитными обрядами",
    quote:
      "«Собираю защиту под конкретную ситуацию: оберег, обряд или работа с домом. Сначала диагностика, потом действия.»",
    rating: 4.8,
    experience: 12,
    price: "от 2 000 ₽",
    category: "Ритуалы",
  },
  {
    slug: "elena",
    name: "Елена",
    specialization: "Ритуалы и консультации",
    description: "Принимает запросы о работе, деньгах и отношениях",
    quote:
      "«Работаю с денежными и любовными запросами. Не обещаю чудес: объясняю, что реально сделать в вашей ситуации.»",
    rating: 4.7,
    experience: 6,
    price: "от 2 500 ₽",
    category: "Ритуалы",
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getMaster(slug: string): Master | undefined {
  return masters.find((m) => m.slug === slug);
}

export const publicRoutes: string[] = [
  "/",
  "/uslugi/",
  ...services.map((s) => `/uslugi/${s.slug}/`),
  "/mastera/",
  ...masters.map((m) => `/mastera/${m.slug}/`),
  "/zayavka/",
];

export type Order = {
  id: number;
  service: string;
  serviceSlug: string;
  master: string;
  masterSlug: string;
  status: string;
  statusKey: "waiting" | "work" | "done";
  date: string;
  action: string;
  request: string;
  answer: string;
};

export const demoOrders: Order[] = [
  {
    id: 104,
    service: "Защитные обряды",
    serviceSlug: "zashchitnye-obryady",
    master: "Алексей",
    masterSlug: "aleksey",
    status: "Ожидает ответа",
    statusKey: "waiting",
    date: "12 ноября 2026",
    action: "Открыть",
    request: "Нужна защита для квартиры: кажется, что после ремонта у соседей стало тяжело дома.",
    answer: "Заявка получена. Мастер ответит в течение рабочего дня и предложит формат работы.",
  },
  {
    id: 98,
    service: "Консультация по Таро",
    serviceSlug: "konsultaciya-po-taro",
    master: "Мария",
    masterSlug: "mariya",
    status: "В работе",
    statusKey: "work",
    date: "5 ноября 2026",
    action: "Написать",
    request: "Не могу решиться на смену работы: хочу понять, стоит ли уходить из компании.",
    answer: "Мастер назначил расклад на пятницу. Можно задать уточняющие вопросы в переписке.",
  },
  {
    id: 86,
    service: "Денежный ритуал",
    serviceSlug: "denezhnye-ritualy",
    master: "Елена",
    masterSlug: "elena",
    status: "Завершён",
    statusKey: "done",
    date: "18 октября 2026",
    action: "Смотреть отчёт",
    request: "Долги по кредитам, хочу стабилизировать доход и закрыть часть обязательств.",
    answer: "Работа завершена. Мастер прислал отчёт: что сделано, что делать в течение месяца и когда повторить.",
  },
];

export function getOrder(id: number): Order | undefined {
  return demoOrders.find((order) => order.id === id);
}

