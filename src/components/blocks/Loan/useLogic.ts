'use client';
import { useState } from 'react';
import { useStrings } from '@/lib/i18n';
import type { BlockOf } from '@/lib/schema';
import { loanSchedule } from './schedule';

/** The rate and term the person set, and the schedule computed from them. */
export function useLogic(block: BlockOf<'loan'>) {
  const strings = useStrings();
  const [rate, setRate] = useState(block.ratePct);
  const [years, setYears] = useState(block.years);

  const schedule = loanSchedule(block.principal, rate, years);

  // The tallest column sets the chart's scale.
  const biggestYear = Math.max(...schedule.perYear.map((year) => year.interest + year.principal));

  // The first year when more goes to the loan itself than to interest.
  const turningYear = schedule.perYear.findIndex((year) => year.principal > year.interest);

  return { strings, rate, setRate, years, setYears, schedule, biggestYear, turningYear };
}
