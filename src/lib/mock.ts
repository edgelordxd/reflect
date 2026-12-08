import type { Block, Questions } from './schema';
import type { GuideMode } from '@/types/guide';

/* Fixtures for mock mode (MOCK=1 or no API key): the whole UI works offline,
   and every block type can be checked by eye. */

/** Follow-up round in mock mode: two questions. */
export function mockFollowUps(): Questions {
  return {
    suggestions: [],
    topic: 'Go deeper',
    safety: null,
    questions: [
      {
        id: 'nuts',
        text: 'Do you know if your wheel nuts are locking nuts?',
        why: 'Locking nuts need a special key, which changes the first step.',
        options: ['Yes, I have the key', 'No locking nuts', 'Not sure'],
      },
      {
        id: 'after',
        text: 'How far do you need to drive on the spare?',
        why: 'A thin spare has a speed and distance limit.',
        options: ['Just home', 'Under 50 km', 'A long trip'],
      },
    ],
  };
}

/* A complex topic (money) gets 5 questions, a simple one 3, as the model is told to decide. */
const MORTGAGE_QS: Questions['questions'] = [
  {
    id: 'stage',
    text: 'Where are you with the mortgage?',
    why: 'Decides whether the guide explains choosing one or managing one you have.',
    options: ['Just exploring', 'Ready to apply', 'Already have one'],
  },
  {
    id: 'price',
    text: 'Roughly how much is the home?',
    why: 'Gives the guide your own numbers instead of an example.',
    options: ['Under 150k', '150-300k', 'Over 300k'],
  },
  {
    id: 'deposit',
    text: 'How much can you put down?',
    why: 'The deposit changes the rate and the monthly payment.',
    options: ['Under 10%', '10-20%', 'More than 20%'],
  },
  {
    id: 'term',
    text: 'How long would you like to repay?',
    why: 'A longer term lowers the payment but raises the total interest.',
    options: ['15 years', '25 years', '30 years'],
  },
  {
    id: 'rate',
    text: 'Fixed or variable rate?',
    why: 'Decides which risks the guide spends time on.',
    options: ['Fixed', 'Variable', "Don't know the difference"],
  },
];

const SEWING = /shirt|sew|рубаш|сороч|шить|шити/i;

const SEWING_QS: Questions['questions'] = [
  {
    id: 'level',
    text: 'Have you sewn before?',
    why: 'Decides whether the plan starts with machine basics.',
    options: ['Never', 'Simple repairs', 'A few garments'],
  },
  {
    id: 'machine',
    text: 'Do you have a sewing machine?',
    why: 'Decides the first purchase and the first stage.',
    options: ['Yes', 'Not yet', 'Can borrow one'],
  },
  {
    id: 'time',
    text: 'How much time a week can you give it?',
    why: 'Sets the pace of every stage.',
    options: ['1-2 evenings', 'Weekends', 'Most days'],
  },
  {
    id: 'goal',
    text: 'What shirt do you want first?',
    why: 'Decides the pattern and the fabric.',
    options: ['Casual cotton shirt', 'Dress shirt', 'Linen summer shirt'],
  },
];

export function mockQuestions(request: string): Questions {
  // Mock stand-in for the model's "unclear" judgement: very short or vowel-less input.
  const text = request.trim();
  if (text.length < 4 || !/[aeiouyаеёиоуыэюяії]/i.test(text))
    return {
      intent: 'unclear',
      suggestions: ['Change a flat tyre', 'Understand a mortgage', 'Bake my first sourdough'],
      topic: text,
      risk: 'none',
      safety: null,
      questions: [],
    };
  // Mock stand-in for the model's "refuse": not about learning, or harmful.
  if (/essay|homework|hack|эссе|есе|домашк|взлом|злам/i.test(request))
    return {
      intent: 'refuse',
      suggestions: ['How to structure an essay', 'How to write a strong introduction'],
      topic: text,
      risk: 'none',
      safety: null,
      questions: [],
    };
  // Mock stand-ins for the model's risk class: a cut or burn is urgent, a mortgage is safe, a tyre depends.
  if (/\bcut\b|burn|bleed|порізав|порезал|поріз|порез|опік|ожог/i.test(request))
    return {
      intent: 'learn',
      suggestions: [],
      topic: 'Treat a cut',
      risk: 'urgent',
      safety:
        'Press a clean cloth firmly on the cut for 10 minutes without lifting it. If blood soaks through or spurts, keep pressing and call 112 (103 in Ukraine).',
      questions: [],
    };
  // Mock stand-in for the model's scope: sewing clothes is a project of stages (a roadmap).
  if (SEWING.test(request))
    return {
      intent: 'learn',
      suggestions: [],
      topic: 'Sew your own shirts',
      scope: 'project',
      risk: 'none',
      safety: null,
      questions: SEWING_QS,
    };
  if (/mortgage|ипотек|іпотек|loan/i.test(request))
    return {
      intent: 'expert',
      suggestions: [],
      topic: 'Understand a mortgage',
      risk: 'none',
      safety: null,
      questions: MORTGAGE_QS,
    };
  return {
    intent: 'learn',
    suggestions: [],
    topic: 'Replace a tyre',
    risk: 'depends',
    safety:
      'If you are on a motorway now: hazard lights on, everyone out on the side away from traffic and behind the barrier, then call 112 or roadside assistance.',
    questions: [
      {
        id: 'kit',
        text: 'What do you have in the boot?',
        why: 'Decides whether you change the wheel or use a repair kit.',
        options: ['Spare wheel and jack', 'Only a repair kit', 'Not sure'],
      },
      {
        id: 'level',
        text: 'Have you done this before?',
        why: 'Decides how much each step is explained.',
        options: ['Never', 'Watched someone', 'Yes, a few times'],
      },
    ],
  };
}

const tyre: (Block | string)[] = [
  {
    type: 'meta',
    title: 'Changing your tyre on a quiet street',
    subtitle: 'Swap the flat for the spare in about 30 minutes, even the first time.',
    forYou: ['Quiet street, not a motorway', 'Spare wheel and jack in the boot', 'First time'],
    minutes: 6,
    sections: ['Before you start', 'Change the wheel', 'After the change'],
  },
  {
    type: 'callout',
    tone: 'safety',
    title: 'Safe first, then the wheel',
    md: 'Park on **flat, firm ground**, handbrake on, hazard lights on. If the car is on a slope or soft verge, move it slowly a few metres first: a jack on a slope can slip.',
  },
  { type: 'heading', text: 'Before you start', tab: 'Prepare' },
  {
    type: 'text',
    md: 'You have a spare and a jack, so this is a full wheel change, not a repair kit job. Most of the effort is loosening the nuts; the rest is careful, not hard.',
  },
  {
    type: 'checklist',
    title: 'What you need',
    items: [
      { label: 'Spare wheel', note: 'Under the boot floor' },
      { label: 'Jack and wheel brace', note: 'Usually next to the spare' },
      { label: 'Locking wheel nut key', note: 'Glovebox or with the tools' },
      { label: 'Gloves and a torch', note: 'Optional, but nice' },
    ],
  },
  {
    type: 'diagram',
    title: 'Which fix fits your flat',
    mermaid:
      'flowchart TD\n  A[Flat tyre] --> B{Sidewall damaged?}\n  B -- yes --> C[Change to spare]\n  B -- no --> D{Have a spare?}\n  D -- yes --> C\n  D -- no --> E[Repair kit, max 80 km/h]\n  C --> F[Drive to a tyre shop]\n  E --> F',
    caption: 'With a spare in the boot you are on the left path.',
  },
  { type: 'heading', text: 'Change the wheel', tab: 'Change' },
  {
    type: 'steps',
    title: 'Step by step',
    items: [
      {
        title: 'Loosen the nuts first',
        md: 'With the wheel still on the ground, turn each nut **half a turn anticlockwise**. Stand on the brace if it is tight.',
        minutes: 5,
      },
      {
        title: 'Jack up the car',
        md: 'Put the jack under the **jacking point** nearest the flat (a notch in the sill, see the manual). Raise until the tyre is 3 cm off the ground.',
        minutes: 5,
        warning: 'Never put any part of your body under the car.',
      },
      {
        title: 'Swap the wheels',
        md: 'Remove the nuts, pull the wheel towards you, lift the spare on and thread the nuts by hand.',
        minutes: 10,
      },
      {
        title: 'Lower and tighten',
        md: 'Lower the car, then tighten the nuts **in a star pattern**, as hard as you can by hand.',
        minutes: 5,
      },
    ],
  },
  '{"type":"text","md": broken line on purpose: the parser skips it}',
  {
    type: 'table',
    title: 'Spare wheel limits',
    columns: ['Spare type', 'Max speed', 'How far'],
    rows: [
      ['Full-size', 'Normal', 'Any distance'],
      ['Space-saver (thin)', '80 km/h', 'About 80 km'],
      ['Repair kit', '80 km/h', 'To the nearest shop'],
    ],
    caption: 'Check the sticker on your spare: it shows the exact limit.',
  },
  { type: 'heading', text: 'After the change', tab: 'After' },
  {
    type: 'chart',
    title: 'Tyre pressure: typical values',
    kind: 'bar',
    unit: 'bar',
    points: [
      { label: 'City car', value: 2.2 },
      { label: 'Family car', value: 2.4 },
      { label: 'SUV', value: 2.6 },
      { label: 'Space-saver', value: 4.2 },
    ],
    caption: 'A space-saver needs much higher pressure: check it at the first petrol station.',
  },
  {
    type: 'callout',
    tone: 'tip',
    title: 'Within 50 km',
    md: 'Re-tighten the nuts after about 50 km and take the flat to a tyre shop: many punctures are repaired for little money.',
  },
  {
    type: 'quiz',
    title: 'Check yourself',
    items: [
      {
        question: 'When do you loosen the wheel nuts?',
        options: ['Before jacking up the car', 'Once the wheel is in the air'],
        answer: 0,
        why: 'On the ground the wheel cannot spin, so the nuts give way.',
      },
      {
        question: 'How fast can you drive on a space-saver?',
        options: ['Up to 80 km/h', 'As usual'],
        answer: 0,
        why: 'Thin spares are made for short, slow trips; the limit is on the wheel.',
      },
    ],
  },
];

const mortgage: Block[] = [
  {
    type: 'meta',
    title: 'How your mortgage really works',
    subtitle: 'See where each payment goes and what changes the total.',
    forYou: ['Buying a first flat', 'About $200,000', 'Want the basics'],
    minutes: 5,
    sections: ['The idea', 'Your numbers', 'What changes the total'],
  },
  { type: 'heading', text: 'The idea', tab: 'Idea' },
  {
    type: 'text',
    md: 'A mortgage is a loan for a home, paid back **monthly** over many years. Each payment covers interest first, and the rest lowers the debt.',
  },
  { type: 'heading', text: 'Your numbers', tab: 'Numbers' },
  {
    type: 'stat',
    title: 'Your payment',
    value: '$1,112',
    caption: 'On $200,000 over 25 years at 4.5%, before insurance and taxes.',
    rows: [
      { label: 'Interest, first month', value: '$750' },
      { label: 'Principal, first month', value: '$362' },
      // Long values, as real guides write them: the e2e test checks they wrap inside a 390px screen.
      { label: 'Home insurance', value: 'a fixed yearly amount, check it with your bank before signing' },
      { label: 'Taxes', value: '' },
    ],
    note: 'Typical example; your bank adds fees and insurance.',
  },
  {
    type: 'loan',
    title: '$200,000 over 25 years at 4.5%',
    principal: 200000,
    ratePct: 4.5,
    years: 25,
    currency: '$',
    caption: 'Early payments are mostly interest, so overpaying early saves the most.',
  },
  { type: 'heading', text: 'What changes the total', tab: 'Total' },
  {
    type: 'table',
    title: 'Same loan, different choices',
    columns: ['Choice', 'Effect'],
    rows: [
      ['15 years instead of 25', 'Higher payment, far less interest'],
      ['Rate 1% lower', 'Saves tens of thousands'],
      ['Overpay $100 a month', 'Ends years earlier'],
    ],
  },
  {
    type: 'callout',
    tone: 'note',
    title: 'Get advice before signing',
    md: 'Ask a broker or the bank for the **APR** and all fees: they change the real cost.',
  },
];

const roadmap: Block[] = [
  {
    type: 'meta',
    title: 'Your path to a shirt that fits',
    subtitle: 'From measurements to a finished cotton shirt in about two months of weekends.',
    forYou: ['First garment', 'Weekends only', 'Casual cotton shirt'],
    minutes: 3,
    sections: ['The plan', 'What to buy', 'Start here'],
  },
  { type: 'heading', text: 'The plan', tab: 'Plan' },
  {
    type: 'text',
    md: 'Seven stages, each building on the one before. Open any stage for its own detailed guide when you get to it.',
  },
  {
    type: 'roadmap',
    title: 'From measurements to a finished shirt',
    items: [
      {
        title: 'Learn the machine',
        goal: 'Sew straight seams and a neat corner on scrap fabric.',
        time: '1 weekend',
        need: 'Machine, scrap cotton',
      },
      {
        title: 'Take your measurements',
        goal: 'A sheet of 12 measurements you trust.',
        time: '1 evening',
        need: 'Tape measure',
      },
      {
        title: 'Choose and adjust a pattern',
        goal: 'A paper pattern in your size, with length and sleeves fixed.',
        time: '1 weekend',
        need: 'Beginner shirt pattern',
      },
      {
        title: 'Make a test shirt',
        goal: 'A cheap test version that shows what to change.',
        time: '2 weekends',
        need: 'Calico, 2 m',
      },
      {
        title: 'Cut the real fabric',
        goal: 'All pieces cut on grain, marked and ready.',
        time: '1 evening',
        need: 'Shirting cotton, 2.5 m',
      },
      { title: 'Sew the shirt', goal: 'Body, collar, sleeves and cuffs joined.', time: '3 weekends' },
      {
        title: 'Buttons and finishing',
        goal: 'Buttonholes, hem and a final press.',
        time: '1 weekend',
        need: '9 buttons',
      },
    ],
  },
  { type: 'heading', text: 'What to buy', tab: 'Buy' },
  {
    type: 'table',
    title: 'Materials for the first shirt',
    columns: ['Item', 'Why', 'Typical price'],
    rows: [
      ['Shirting cotton, 2.5 m', 'Easy to sew, breathes, lasts', '€25-40'],
      ['Calico, 2 m', 'For the test shirt', '€8'],
      ['Beginner shirt pattern', 'Clear steps, one size range', '€12-18'],
      ['Interfacing, 0.5 m', 'Keeps collar and cuffs crisp', '€4'],
    ],
    caption: 'Typical prices; good cotton costs more but lasts years.',
  },
  { type: 'heading', text: 'Start here', tab: 'Start' },
  {
    type: 'text',
    md: 'This weekend: thread the machine and sew ten straight lines on scrap fabric. Open stage 1 for how.',
  },
];

const stage: Block[] = [
  {
    type: 'meta',
    title: 'Take your measurements',
    subtitle: 'Twelve numbers that make the pattern fit you.',
    forYou: ['First garment'],
    minutes: 5,
    sections: ['Get ready', 'Measure', 'Check'],
  },
  { type: 'heading', text: 'Get ready', tab: 'Prepare' },
  { type: 'text', md: 'Wear a thin T-shirt, stand relaxed, and ask someone to help with the back.' },
  { type: 'heading', text: 'Measure', tab: 'Measure' },
  {
    type: 'steps',
    title: 'Measure in this order',
    items: [
      { title: 'Neck', md: 'Around the base of the neck, one finger under the tape.', minutes: 2 },
      { title: 'Chest', md: 'Around the fullest part, tape level at the back.', minutes: 2 },
      { title: 'Sleeve', md: 'From the shoulder point over the bent elbow to the wrist bone.', minutes: 2 },
    ],
  },
  { type: 'heading', text: 'Check', tab: 'Check' },
  {
    type: 'table',
    title: 'Compare with the pattern',
    columns: ['Measure', 'Yours', 'Pattern'],
    rows: [
      ['Neck', '39 cm', '39 cm'],
      ['Chest', '98 cm', '100 cm'],
    ],
  },
  {
    type: 'checklist',
    title: 'Stage mastered when',
    items: [{ label: 'All 12 measurements are written down' }, { label: 'Two tries agree within 1 cm' }],
  },
  {
    type: 'quiz',
    title: 'Check yourself',
    items: [
      {
        question: 'How tight should the tape be around the neck?',
        options: ['One finger under it', 'Snug on the skin'],
        answer: 0,
        why: 'The finger is the ease a collar needs to close comfortably.',
      },
    ],
  },
];

export function mockGuideText(request: string, mode: GuideMode = {}): string {
  const blocks = mode.step
    ? stage
    : mode.roadmap
      ? roadmap
      : /mortgage|ипотек|іпотек|loan/i.test(request)
        ? mortgage
        : tyre;
  return blocks.map((block) => (typeof block === 'string' ? block : JSON.stringify(block))).join('\n');
}
