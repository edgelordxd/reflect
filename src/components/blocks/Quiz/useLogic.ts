'use client';
import { useState } from 'react';
import { useStrings } from '@/lib/i18n';
import type { BlockOf } from '@/lib/schema';

/** Which option was picked for each question. One try per question: the answer shows at once, nothing is graded. */
export function useLogic(block: BlockOf<'quiz'>) {
  const strings = useStrings();
  const [picked, setPicked] = useState<(number | undefined)[]>([]);

  const pick = (question: number, option: number) =>
    setPicked((previous) => {
      if (previous[question] !== undefined) return previous;
      const next = [...previous];
      next[question] = option;
      return next;
    });

  const answered = block.items.filter((_, index) => picked[index] !== undefined).length;
  const right = block.items.filter((item, index) => picked[index] === item.answer).length;
  const finished = answered === block.items.length;

  /** The class of one option: the right one shows once the question is answered, a wrong pick is marked. */
  const optionClass = (question: number, option: number) => {
    const choice = picked[question];
    if (choice === undefined) return 'opt';
    if (option === block.items[question]?.answer) return choice === option ? 'opt on right' : 'opt right';
    return choice === option ? 'opt wrong' : 'opt';
  };

  return { strings, picked, pick, optionClass, right, finished };
}
