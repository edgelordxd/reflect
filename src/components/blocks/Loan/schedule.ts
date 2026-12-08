/* Loan maths. The model only picks the inputs; every number on screen is computed here. Plain functions: no React. */
import { MONTHS_PER_YEAR } from './constants';

/** Interest and principal paid in one year of the loan. */
export type LoanYear = { interest: number; principal: number };

/** Standard annuity schedule (the same payment every month), summed per year. */
export function loanSchedule(principal: number, ratePct: number, years: number) {
  const months = years * MONTHS_PER_YEAR;
  const monthlyRate = ratePct / 100 / MONTHS_PER_YEAR;
  const monthly =
    monthlyRate === 0 ? principal / months : (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));

  const perYear: LoanYear[] = [];
  let balance = principal;

  for (let year = 0; year < years; year++) {
    let interestThisYear = 0;
    let principalThisYear = 0;

    for (let month = 0; month < MONTHS_PER_YEAR; month++) {
      const interest = balance * monthlyRate;
      interestThisYear += interest;
      principalThisYear += monthly - interest;
      balance -= monthly - interest;
    }

    perYear.push({ interest: interestThisYear, principal: principalThisYear });
  }

  const total = monthly * months;
  return { monthly, total, interest: total - principal, perYear };
}

/** "$1,234" with the model's currency sign. */
export const formatMoney = (value: number, currency: string) =>
  `${currency}${Math.round(value).toLocaleString('en-US')}`;
