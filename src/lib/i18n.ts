import { useSyncExternalStore } from 'react';
import { LANG_KEY } from './constants/i18n';

/* Interface language: English or Ukrainian (strings from the design system README).
   The guide and the questions follow the language of the request, not this setting.
   Ukrainian texts are gender-neutral (informal "ти", no past-tense forms that show gender). */

export type Lang = 'en' | 'uk';
/** A question of the "About you" profile; key is how the answer is stored and sent (src/lib/profile.ts). */
export type ProfileQuestion = {
  key: import('@/types/profile').ProfileKey;
  /** Short name of the answer in the "About you" overview. */
  label: string;
  text: string;
  why: string;
  options: string[];
  placeholder?: string;
};

const en = {
  langName: 'English',
  tagline: 'Learn it your way.',
  menu: 'Menu',
  yourGuides: 'Your guides',
  animatedBg: 'Animated background',
  language: 'Language',
  movingBgOffer: 'The background is animated',
  turnOff: 'Turn off',
  keepMoving: 'Keep it moving',
  askTitle: 'What do you want to learn?',
  askCaption: 'In your own words. A few quick questions, then a guide written for you.',
  // Shown one after another in the empty input on the home screen: goals from the life of people aged 22-40.
  askExamples: [
    'e.g. my first mortgage',
    'e.g. register as a sole trader',
    'e.g. switch careers into IT',
    'e.g. sew my first shirt',
    'e.g. run my first half marathon',
    'e.g. change a flat tire',
  ],
  continue: 'Continue',
  preparing: 'Preparing questions',
  preparingStatus: 'Preparing your questions',
  waitLines: [
    'Reading what you wrote…',
    'Thinking about what matters in your situation…',
    'Choosing the questions that change your guide…',
  ],
  dictate: 'Dictate',
  stopDictation: 'Stop dictation',
  listening: 'Listening…',
  micBlocked: 'Microphone access is off',
  back: 'Back',
  ofTotal: (current: number, total: number) => `${current} of ${total}`,
  staySafe: 'First, stay safe',
  gotIt: 'Got it',
  callEmergency: 'Call 112',
  whereText: 'Is this happening right now?',
  whereWhy: 'If it is happening now, you get the first steps at once instead of more questions.',
  whereNow: 'Yes, right now',
  whereSafe: 'No, I am somewhere safe',
  wherePlan: 'I want to be ready',
  urgentFallback:
    'If someone is badly hurt, bleeding heavily, unconscious or struggling to breathe, call 112 now. Otherwise get to a safe place first; the steps are on their way.',
  tryAgain: 'Try again',
  thinking: 'Thinking what matters for your situation…',
  questions: 'Questions',
  skipDeeper: 'Skip, write the detailed guide now',
  skipFirst: 'Skip questions, write a general guide',
  skipEnough: 'Enough questions, write my guide',
  ownAnswer: 'Your own answer',
  ownPlaceholder: 'Or in your own words',
  sendAnswer: 'Send answer',
  unclearTitle: 'What did you mean?',
  unclearText: (req: string, any: boolean) =>
    `We could not make sense of “${req}”. ${any ? 'Pick one, or write it again.' : 'Write it again in a few words.'}`,
  rewritePlaceholder: 'Write it again, briefly',
  refuseTitle: 'I can’t help with that one',
  refuseText: (any: boolean) =>
    `reflect writes guides for learning something. ${any ? 'Maybe one of these, or write what you want to learn.' : 'Write what you want to learn.'}`,
  railStepsTitle: 'What to do now',
  railStepsFirst: 'First actions',
  railCallTitle: 'Call 112 now if',
  railCallTab: 'Call',
  railCallItems: [
    'Bleeding does not stop after 10 minutes of firm pressure, or blood spurts',
    'Someone is unconscious, confused or struggling to breathe',
    'There is chest pain, a seizure or signs of a severe allergic reaction',
    'A burn is larger than a palm, or on the face, hands or groin',
    'You are not sure: calling is always allowed',
  ],
  railAskTitle: 'What to ask a specialist',
  railAskTab: 'Ask',
  railAskItems: [
    'What are my options in my exact situation?',
    'What are the risks and downsides of each option?',
    'What will it cost, and how long will it take?',
    'What documents, numbers or test results should I bring?',
    'What should I watch for, and when should I come back?',
  ],
  expertTitle: 'Not a replacement for a specialist',
  expertText:
    'This guide helps you understand the topic and prepare. Decisions about your health, a legal case or big money are best checked with a professional: the last section lists what to ask them.',
  newGuide: 'New guide',
  guideWaitTitle: 'Writing your guide',
  guideWaitLines: ['Reading your answers…', 'Choosing what to show with pictures…', 'Planning the sections for you…'],
  guideTailLines: ['Writing the next part…', 'Drawing the visuals…', 'Checking it fits your answers…'],
  writingGuide: 'Writing your guide…',
  keptAbove: 'What arrived is kept above.',
  keptAnswers: 'Your answers are kept, so retrying takes one tap.',
  deeperTitle: 'Want a more detailed guide?',
  deeperText: (count: number) =>
    `Answer ${count} more ${count === 1 ? 'question' : 'questions'} about what is still open, and get a deeper version written for you.`,
  deeperTextLoading: 'A few more questions about what is still open, and a deeper version written for you.',
  answerMore: (count: number) => `Answer ${count} more`,
  askMore: 'Ask me more',
  fitTitle: 'Did this fit your situation?',
  fitText: 'Ask for a different take. Your answers stay the same.',
  simpler: 'Simpler',
  disclaimer: 'Written by AI from your answers. For anything risky, double-check with a professional.',
  /** Divider between the guide and the panels about the app (more detail, About you, did it fit). */
  beyondGuide: 'Beyond this guide',
  overview: 'Overview',
  guideSections: 'Guide sections',
  next: (tab: string) => `Next: ${tab}`,
  min: (count: number) => `${count} min`,
  stages: (count: number) => `${count} stages`,
  toGet: (items: string) => `Get: ${items}`,
  openStage: 'Open stage guide',
  openStageShort: 'Open',
  openStageAgain: 'Open again',
  stageOf: (stage: number, total: number) => `Stage ${stage} of ${total}`,
  makePlan: 'Step-by-step plan',
  oneGuide: 'One short guide',
  backToPlan: 'Back to the plan',
  nextStage: 'Next stage',
  quizOptional: 'Optional',
  quizScore: (right: number, total: number) => `${right} of ${total} right`,
  quizRight: 'Right.',
  quizWrong: 'Not quite.',
  sources: 'Sources',
  monthly: 'Monthly',
  interestTotal: 'Interest in total',
  interest: 'Interest',
  paysOff: 'Pays off the loan',
  years: (count: number) => `Years 1–${count}`,
  rate: 'Rate',
  yearsLabel: 'Years',
  less: (label: string) => `Less ${label}`,
  more: (label: string) => `More ${label}`,
  loanAria: (count: number) => `Each year's payments split into interest and principal over ${count} years`,
  flip: (year: number) => `From year ${year} most of each payment lowers the debt. `,
  libEmpty: 'No guides yet. The ones you get are kept here, on this device.',
  deleteGuide: 'Delete guide',
  offlineTitle: 'No connection',
  offlineText:
    'Check Wi-Fi or mobile data. Everything you typed is kept, and you carry on where you were as soon as you are back online.',
  errGeneric: 'Something went wrong. Try again.',
  errDropped: 'The connection dropped. Try again.',
  errGuideStart: 'Could not start the guide. Try again.',
  errDroppedShort: 'The connection dropped.',
  errOffline: 'No internet connection.',
  aboutYou: 'About you',
  profileOfferTitle: 'Make the next guides fit you',
  profileOfferText: (count: number) =>
    `${count} short questions about you, about a minute. Next time there is less to ask. Kept only on this device.`,
  fillIn: 'Fill in',
  notNow: 'Not now',
  skip: 'Skip',
  profileSaved: 'Saved. The next guides will take it into account.',
  profileCount: (count: number, total: number) => `${count} of ${total}`,
  budgetUpTo: (amount: string) => `Up to ${amount}`,
  budgetBetween: (from: string, to: string) => `${from}–${to}`,
  budgetOver: (amount: string) => `More than ${amount}`,
  profileEmpty: 'Not filled in',
  profileIntro: 'Every guide takes this into account. Kept only on this device. Tap a line to change it.',
  notAnswered: 'Not answered',
  keepAsIs: 'Keep as it is',
  removeAnswer: 'Remove this answer',
  change: 'Change',
  profileQs: [
    {
      key: 'place',
      label: 'Where you live',
      text: 'Where do you live?',
      why: 'Prices, laws and shops differ by country and city.',
      options: [],
      placeholder: 'Country and city',
    },
    {
      key: 'learn',
      label: 'How you like to learn',
      text: 'How do you like to learn?',
      why: 'Decides how long the guides are and how much they show.',
      options: ['Short, step by step', 'In depth, with the why', 'As many visuals as possible'],
    },
    {
      key: 'age',
      label: 'Age',
      text: 'How old are you?',
      why: 'Changes the examples, and the advice on money and health.',
      options: ['Under 25', '25–34', '35–44', '45 or older'],
    },
    {
      key: 'work',
      label: 'What you do',
      text: 'What do you do?',
      why: 'Examples and terms come from your world.',
      options: ['Studying', 'Office work', 'Hands-on work', 'Own business'],
      placeholder: 'Your job or field',
    },
    {
      key: 'budget',
      label: 'Usual budget',
      text: 'What budget usually suits you for something new?',
      why: 'Decides which tools, products and services the guides suggest.',
      // Filled in on the device: ranges in the local currency (localProfileQuestions).
      options: [],
    },
    {
      key: 'time',
      label: 'Time a week',
      text: 'How much time a week do you have for learning?',
      why: 'Decides how a guide or a plan is split up.',
      options: ['Up to 2 hours', '3–5 hours', '6 hours or more'],
    },
    {
      key: 'limits',
      label: 'Keep in mind',
      text: 'Anything guides should keep in mind?',
      why: 'Optional. Health, diet, kids or pets at home: only if you want to share.',
      options: ['Health limits', 'A special diet', 'Kids at home', 'Pets at home'],
      placeholder: 'In your own words',
    },
  ] as ProfileQuestion[],
};
export type Dict = typeof en;

const uk: Dict = {
  langName: 'Українська',
  tagline: 'Вчися по-своєму.',
  menu: 'Меню',
  yourGuides: 'Твої гайди',
  animatedBg: 'Анімований фон',
  language: 'Мова',
  movingBgOffer: 'Фон анімований',
  turnOff: 'Вимкнути',
  keepMoving: 'Залишити рух',
  askTitle: 'Чого хочеш навчитися?',
  askCaption: 'Своїми словами. Кілька коротких запитань, потім гайд саме для тебе.',
  askExamples: [
    'напр. перша іпотека',
    'напр. відкрити ФОП',
    'напр. перейти в IT',
    'напр. пошити першу сорочку',
    'напр. пробігти перший напівмарафон',
    'напр. замінити колесо',
  ],
  continue: 'Далі',
  preparing: 'Готую запитання',
  preparingStatus: 'Готую твої запитання',
  waitLines: ['Читаю твій запит…', 'Думаю, що важливо у твоїй ситуації…', 'Обираю запитання, які змінять твій гайд…'],
  dictate: 'Диктувати',
  stopDictation: 'Зупинити диктування',
  listening: 'Слухаю…',
  micBlocked: 'Доступ до мікрофона вимкнено',
  back: 'Назад',
  ofTotal: (current, total) => `${current} з ${total}`,
  staySafe: 'Спершу безпека',
  gotIt: 'Зрозуміло',
  callEmergency: 'Подзвонити 112',
  whereText: 'Це відбувається просто зараз?',
  whereWhy: 'Якщо зараз, одразу отримаєш перші кроки замість інших запитань.',
  whereNow: 'Так, просто зараз',
  whereSafe: 'Ні, я в безпечному місці',
  wherePlan: 'Хочу знати заздалегідь',
  urgentFallback:
    'Якщо хтось сильно поранений, сильно кровоточить, без свідомості чи важко дихає, телефонуй 103 або 112 просто зараз. Інакше спершу перейди в безпечне місце: кроки вже готуються.',
  tryAgain: 'Спробувати ще',
  thinking: 'Думаю, що важливо у твоїй ситуації…',
  questions: 'Запитання',
  skipDeeper: 'Пропустити, написати детальний гайд',
  skipFirst: 'Пропустити запитання, написати загальний гайд',
  skipEnough: 'Досить запитань, написати гайд',
  ownAnswer: 'Твоя відповідь',
  ownPlaceholder: 'Або своїми словами',
  sendAnswer: 'Надіслати відповідь',
  unclearTitle: 'Що саме ти маєш на увазі?',
  unclearText: (req, any) =>
    `Не вдалося зрозуміти «${req}». ${any ? 'Обери варіант або напиши ще раз.' : 'Напиши ще раз кількома словами.'}`,
  rewritePlaceholder: 'Напиши ще раз коротко',
  refuseTitle: 'З цим допомогти не вийде',
  refuseText: (any) =>
    `reflect пише гайди, щоб чогось навчитися. ${any ? 'Можливо, щось із цього, або напиши, чого хочеш навчитися.' : 'Напиши, чого хочеш навчитися.'}`,
  railStepsTitle: 'Що робити зараз',
  railStepsFirst: 'Перші дії',
  railCallTitle: 'Телефонуй 112 просто зараз, якщо',
  railCallTab: 'Дзвінок',
  railCallItems: [
    'Кров не зупиняється після 10 хвилин сильного притискання або б’є струменем',
    'Людина без свідомості, сплутана або важко дихає',
    'Біль у грудях, судоми чи ознаки сильної алергічної реакції',
    'Опік більший за долоню або на обличчі, руках чи в паху',
    'Є сумнів: подзвонити можна завжди',
  ],
  railAskTitle: 'Що запитати у фахівця',
  railAskTab: 'Запитання',
  railAskItems: [
    'Які варіанти є саме в моїй ситуації?',
    'Які ризики й мінуси кожного варіанта?',
    'Скільки це коштуватиме і скільки триватиме?',
    'Які документи, цифри чи аналізи взяти з собою?',
    'На що звертати увагу і коли прийти знову?',
  ],
  expertTitle: 'Не замінює фахівця',
  expertText:
    'Цей гайд допоможе розібратися в темі й підготуватися. Рішення щодо здоров’я, юридичної справи чи великих грошей краще перевірити з фахівцем: в останньому розділі є запитання до нього.',
  newGuide: 'Новий гайд',
  guideWaitTitle: 'Пишу твій гайд',
  guideWaitLines: ['Читаю твої відповіді…', 'Обираю, що показати наочно…', 'Планую розділи для тебе…'],
  guideTailLines: ['Пишу наступну частину…', 'Малюю ілюстрації…', 'Звіряю з твоїми відповідями…'],
  writingGuide: 'Пишу твій гайд…',
  keptAbove: 'Те, що встигло прийти, лишилося вище.',
  keptAnswers: 'Твої відповіді збережено, повтор в один дотик.',
  deeperTitle: 'Хочеш детальніший гайд?',
  deeperText: (count) =>
    `Ще ${count} ${count === 1 ? 'відповідь' : count < 5 ? 'відповіді' : 'відповідей'} про те, що лишилося відкритим, і отримаєш глибшу версію саме для тебе.`,
  deeperTextLoading: 'Ще кілька запитань про те, що лишилося відкритим, і глибша версія саме для тебе.',
  answerMore: (count) => `Ще ${count} ${count === 1 ? 'відповідь' : count < 5 ? 'відповіді' : 'відповідей'}`,
  askMore: 'Запитай ще',
  fitTitle: 'Чи підійшло це до твоєї ситуації?',
  fitText: 'Попроси інший варіант. Відповіді лишаються ті самі.',
  simpler: 'Простіше',
  disclaimer: 'Написано ШІ за твоїми відповідями. Якщо є ризик, перевір у фахівця.',
  beyondGuide: 'Поза цим гайдом',
  overview: 'Огляд',
  guideSections: 'Розділи гайду',
  next: (tab) => `Далі: ${tab}`,
  min: (count) => `${count} хв`,
  stages: (count) => `Етапів: ${count}`,
  toGet: (items) => `Потрібно: ${items}`,
  openStage: 'Гайд до етапу',
  openStageShort: 'Відкрити',
  openStageAgain: 'Відкрити знову',
  stageOf: (stage, total) => `Етап ${stage} з ${total}`,
  makePlan: 'Покроковий план',
  oneGuide: 'Один короткий гайд',
  backToPlan: 'Назад до плану',
  nextStage: 'Наступний етап',
  quizOptional: 'За бажанням',
  quizScore: (right, total) => `Правильно: ${right} з ${total}`,
  quizRight: 'Так.',
  quizWrong: 'Не зовсім.',
  sources: 'Джерела',
  monthly: 'Щомісяця',
  interestTotal: 'Відсотки загалом',
  interest: 'Відсотки',
  paysOff: 'Гасить борг',
  years: (count) => `Роки 1–${count}`,
  rate: 'Ставка',
  yearsLabel: 'Роки',
  less: (label) => `Менше: ${label}`,
  more: (label) => `Більше: ${label}`,
  loanAria: (count) => `Платежі кожного року, поділені на відсотки й тіло боргу, за ${count} років`,
  flip: (year) => `З ${year}-го року більша частина платежу гасить борг. `,
  libEmpty: 'Гайдів ще немає. Ті, що отримаєш, зберігаються тут, на цьому пристрої.',
  deleteGuide: 'Видалити гайд',
  offlineTitle: "Немає з'єднання",
  offlineText:
    "Перевір Wi-Fi або мобільний інтернет. Усе введене збережено, і ти продовжиш з того ж місця, щойно з'єднання повернеться.",
  errGeneric: 'Щось пішло не так. Спробуй ще.',
  errDropped: "З'єднання обірвалося. Спробуй ще.",
  errGuideStart: 'Не вдалося почати гайд. Спробуй ще.',
  errDroppedShort: "З'єднання обірвалося.",
  errOffline: 'Немає інтернету.',
  aboutYou: 'Про тебе',
  profileOfferTitle: 'Наступні гайди — під тебе',
  profileOfferText: (count: number) =>
    `${count} коротких запитань про тебе, приблизно хвилина. Наступного разу питати доведеться менше. Зберігається лише на цьому пристрої.`,
  fillIn: 'Заповнити',
  notNow: 'Не зараз',
  skip: 'Пропустити',
  profileSaved: 'Збережено. Наступні гайди це врахують.',
  profileCount: (count: number, total: number) => `${count} з ${total}`,
  budgetUpTo: (amount: string) => `До ${amount}`,
  budgetBetween: (from: string, to: string) => `${from}–${to}`,
  budgetOver: (amount: string) => `Понад ${amount}`,
  profileEmpty: 'Не заповнено',
  profileIntro: 'Кожен гайд це враховує. Зберігається лише на цьому пристрої. Торкнись рядка, щоб змінити.',
  notAnswered: 'Без відповіді',
  keepAsIs: 'Залишити як є',
  removeAnswer: 'Прибрати цю відповідь',
  change: 'Змінити',
  profileQs: [
    {
      key: 'place',
      label: 'Де живеш',
      text: 'Де ти живеш?',
      why: 'Ціни, закони й магазини залежать від країни та міста.',
      options: [],
      placeholder: 'Країна і місто',
    },
    {
      key: 'learn',
      label: 'Як зручніше вчитися',
      text: 'Як тобі зручніше вчитися?',
      why: 'Від цього залежить довжина гайдів і скільки в них візуалу.',
      options: ['Коротко, по кроках', 'Детально, з поясненнями', 'Якомога більше візуалу'],
    },
    {
      key: 'age',
      label: 'Вік',
      text: 'Скільки тобі років?',
      why: "Змінює приклади й поради щодо грошей та здоров'я.",
      options: ['До 25', '25–34', '35–44', '45 і більше'],
    },
    {
      key: 'work',
      label: 'Чим займаєшся',
      text: 'Чим ти займаєшся?',
      why: 'Приклади й терміни будуть з твого світу.',
      options: ['Навчання', 'Офісна робота', 'Робота руками', 'Свій бізнес'],
      placeholder: 'Твоя робота чи сфера',
    },
    {
      key: 'budget',
      label: 'Звичний бюджет',
      text: 'Який бюджет на щось нове тобі зазвичай підходить?',
      why: 'Від цього залежить, які інструменти, товари й послуги радять гайди.',
      options: [],
    },
    {
      key: 'time',
      label: 'Час на тиждень',
      text: 'Скільки часу на тиждень є на навчання?',
      why: 'Від цього залежить, як гайд чи план ділиться на частини.',
      options: ['До 2 годин', '3–5 годин', '6 годин і більше'],
    },
    {
      key: 'limits',
      label: 'Що враховувати',
      text: 'Що гайдам варто враховувати?',
      why: "Необов'язково. Здоров'я, дієта, діти чи тварини вдома: лише якщо хочеш.",
      options: ["Обмеження зі здоров'ям", 'Особлива дієта', 'Діти вдома', 'Тварини вдома'],
      placeholder: 'Своїми словами',
    },
  ],
};

export const DICT: Record<Lang, Dict> = { en, uk };

let current: Lang | null = null;
const listeners = new Set<() => void>();

function initial(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'uk') return saved;
  } catch (error) {
    console.error('[lang] could not read the saved language', error);
  }
  return navigator.language?.toLowerCase().startsWith('uk') ? 'uk' : 'en';
}

export function getLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  if (!current) {
    current = initial();
    document.documentElement.lang = current;
  }
  return current;
}

export function setLang(lang: Lang) {
  current = lang;
  document.documentElement.lang = lang;

  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch (error) {
    console.error('[lang] could not save the language', error);
  }

  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Interface strings for the current language; the server render and hydration use English. */
export function useStrings(): Dict {
  return useSyncExternalStore(
    subscribe,
    () => DICT[getLang()],
    () => en,
  );
}
export function useLang(): Lang {
  return useSyncExternalStore(subscribe, getLang, () => 'en' as Lang);
}
/** For non-React code (client.ts errors). */
export function getStrings(): Dict {
  return DICT[getLang()];
}
