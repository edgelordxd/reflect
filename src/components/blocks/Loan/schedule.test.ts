import { describe, expect, it } from 'vitest';
import { loanSchedule } from './schedule';

describe('loan schedule', () => {
  it('matches the standard annuity formula', () => {
    const schedule = loanSchedule(200000, 4.5, 25);
    expect(Math.round(schedule.monthly)).toBe(1112);

    const principalPaid = schedule.perYear.reduce((sum, year) => sum + year.principal, 0);
    expect(Math.round(principalPaid)).toBe(200000);
  });

  it('handles a zero rate', () => {
    expect(loanSchedule(12000, 0, 1).monthly).toBe(1000);
  });
});
