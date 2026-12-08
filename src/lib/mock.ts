import type { Block, Questions } from './schema';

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
    type: 'photo',
    query: 'lug wrench',
    alt: 'A cross-shaped wheel brace',
    caption: 'The wheel brace: the cross shape gives you four sizes and more leverage.',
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

export function mockGuideText(request: string): string {
  const blocks = /mortgage|ипотек|іпотек|loan/i.test(request) ? mortgage : tyre;
  return blocks.map((block) => (typeof block === 'string' ? block : JSON.stringify(block))).join('\n');
}
