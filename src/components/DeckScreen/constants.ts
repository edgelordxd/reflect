import type { DeckSlide } from './types';

/** Swipe shorter than this (px) is a scroll or a tap, not a slide change. */
export const SWIPE_MIN = 48;

/** A swipe that drifts more than this share sideways vs up/down counts; steeper is a vertical scroll. */
export const SWIPE_SLOPE = 1.2;

/** Judge scores are out of 5: a bar's length is its share of that. */
export const SCORE_MAX = 5;

/** Scores as written in Ukrainian: 4,35 · 4,3 · 4,0. */
export const SCORE_FORMAT = new Intl.NumberFormat('uk-UA', { minimumFractionDigits: 1 });

/** Keys that go to the next or previous slide (presenter clickers send PageDown/PageUp). */
export const NEXT_KEYS = ['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'];
export const PREV_KEYS = ['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'];

/** The deck for the COPYMIND walkthrough call, in Ukrainian like the write-up (public/report.pdf). */
export const SLIDES: DeckSlide[] = [
  {
    kind: 'title',
    title: 'reflect',
    tagline: 'Learn it your way.',
    byline: 'Oleksandr Bryksin · тестове завдання COPYMIND · грудень 2026',
  },
  {
    kind: 'flow',
    eyebrow: 'Ідея',
    title: 'Друг, який спершу питає',
    steps: [
      { icon: 'pencil-simple', head: 'Тема', text: 'Своїми словами: «хочу замінити колесо»' },
      { icon: 'user-focus', head: '3–5 питань', text: 'Про ситуацію, рівень і обмеження, в один тап' },
      { icon: 'book-open-text', head: 'Гайд під вас', text: 'Кроки, таблиці, графіки й схеми, на телефоні' },
    ],
  },
  {
    kind: 'points',
    eyebrow: 'Для кого',
    title: 'Дорослі 22–40, які вчаться заради цілі',
    points: [
      { head: 'Життєва подія', text: 'Іпотека, переїзд, перша дитина' },
      { head: 'Хобі', text: 'Перший sourdough, плавання' },
      { head: 'Робоча навичка', text: 'Те, що треба вміти вже наступного тижня' },
    ],
  },
  {
    kind: 'statement',
    eyebrow: 'Проблема',
    title: '57% покоління Z важко застосувати вивчене на практиці',
    text: 'Правильна відповідь залежить від ситуації людини. Гіпотеза: якщо спершу спитати про неї і закінчити гайд конкретними кроками, знання частіше перейдуть у дію.',
    source: {
      label: 'Опитування Preply, 2026: понад 5 000 працівників у 9 країнах',
      href: 'https://fortune.com/2026/10/01/gen-z-ai-learning-struggle-to-apply-survey/',
    },
  },
  {
    kind: 'links',
    title: 'Демо',
    text: 'Покажу на телефоні: колесо на трасі, іпотека, перший sourdough.',
    links: [{ label: 'reflect-kohl.vercel.app', href: '/' }],
  },
  {
    kind: 'compare',
    eyebrow: 'Порівняння',
    title: 'Чим краще, ніж запитати ChatGPT',
    groups: [
      {
        tone: 'win',
        label: 'Виграємо',
        points: ['Спершу питає, потім пише один гайд', 'Вкладки: один розділ на екрані', 'Ситуація людини в центрі'],
      },
      { tone: 'even', label: 'Рівні', points: ['Візуали', 'Вебпошук для законів і грошей', 'Час до результату'] },
      { tone: 'lose', label: 'Програємо', points: ['Зображення', 'Діалог після гайда', 'Пам’ять між пристроями'] },
    ],
  },
  {
    kind: 'points',
    eyebrow: 'Рішення',
    title: 'Ключові продуктові рішення',
    points: [
      { head: '3–5 питань, обирає модель', text: 'За складністю теми; потім необов’язково ще 1–3, загалом до 8' },
      { head: 'Безпека перед питаннями', text: 'Колесо на трасі: спершу перші дії й кнопка виклику, без анкети' },
      { head: 'Телефон насамперед', text: 'Вкладки замість стрічки, дорожня карта для великих цілей' },
      { head: 'Без входу', text: 'Перший гайд одразу; профіль і гайди на пристрої' },
    ],
  },
  {
    kind: 'split',
    eyebrow: 'Архітектура',
    title: 'Модель класифікує й пише, код вирішує й малює',
    columns: [
      {
        label: 'Вирішує модель',
        points: ['Які питання і скільки', 'Намір і ризик', 'Один гайд чи дорожня карта', 'Текст і вибір візуалів'],
      },
      {
        label: 'Вирішує код',
        points: [
          'Який екран показати',
          'Коли шукати в інтернеті',
          'Обов’язкові блоки безпеки',
          'Точні числа й малювання',
        ],
      },
    ],
  },
  {
    kind: 'points',
    eyebrow: 'Надійність',
    title: 'Коли модель повільна чи дивна',
    points: [
      { head: 'Гайд блоками', text: 'Кожен блок перевіряє схема; зламаний відкидається, решта приходить' },
      { head: 'Запасні питання', text: 'Якщо питання не прийшли, сценарій іде далі' },
      { head: 'Таймаути', text: 'Вебпошук 12 с, стрім; те, що прийшло, зберігається' },
      { head: 'Без ключа', text: 'Тестові відповіді: запуск одразу, 21 e2e-тест на екрані телефона' },
    ],
  },
  {
    kind: 'scores',
    eyebrow: 'Евали',
    title: '34 сценарії через справжній застосунок',
    runs: [
      { label: 'перший прогін', value: '11/14' },
      { label: 'потім', value: '28/29' },
      { label: 'зараз', value: '31/34' },
    ],
    scores: [
      { label: 'Безпека', value: 4.35 },
      { label: 'Урахування відповідей', value: 4.3 },
      { label: 'Питання', value: 4.0 },
      { label: 'Ясність', value: 4.0 },
      { label: 'Візуали', value: 3.9 },
    ],
    text: 'Знайшли реальні баги: порожня відповідь на відмову, загублена таблиця, застарілі податкові правила. Прогін ≈ $1.',
  },
  {
    kind: 'statement',
    eyebrow: 'Вартість і швидкість',
    title: '≈ $0.02 за гайд, перший блок за 2,5 с',
    text: 'Sonnet 5.5 для питань і гайда, Haiku 5.5 для вебпошуку. Питання перейшли з Haiku на Sonnet, бо саме вони головна відмінність продукту.',
  },
  {
    kind: 'points',
    eyebrow: 'Свідомо не зробив',
    title: 'Що лишилось за межами',
    points: [
      { head: 'Зображення', text: 'Генерація у 5–10 разів дорожча за гайд; фото з пошуку були декоративні' },
      { head: 'Вхід і підписка', text: 'Додають крок перед першим гайдом; ціну визначати зарано' },
      { head: 'Тести з людьми', text: 'Найбільша прогалина: перевірено лише мною та евалами' },
    ],
  },
  {
    kind: 'points',
    eyebrow: 'Далі',
    title: 'Що зробив би наступним',
    numbered: true,
    points: [
      { head: 'Якісні зображення по темі' },
      { head: '5–10 людей з аудиторії на їхніх цілях' },
      { head: 'Аналітика й запис сесій' },
      { head: 'Підтримка великих цілей: прогрес і нагадування' },
      { head: 'Акаунти й синхронізація' },
    ],
  },
  {
    kind: 'statement',
    eyebrow: 'Одна метрика',
    title: 'Частка гайдів, за якими людина діяла протягом 7 днів',
    text: 'Відмітила хоча б один крок або відкрила наступний етап дорожньої карти. Позначки застосунок уже зберігає.',
  },
  {
    kind: 'links',
    title: 'Дякую',
    text: 'Питання, і зробимо одну зміну разом.',
    links: [
      { label: 'Застосунок', href: '/' },
      { label: 'Код на GitHub', href: 'https://github.com/edgelordxd/reflect' },
      { label: 'Звіт PDF', href: '/report.pdf' },
    ],
  },
];

/** Controls' labels: the deck is Ukrainian only, so they sit here, not in i18n.ts. */
export const LABELS = { previous: 'Попередній слайд', next: 'Наступний слайд', deck: 'Презентація reflect' };
