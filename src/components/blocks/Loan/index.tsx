'use client';
import { Icon } from '../../Icon';
import { RATE_MAX, RATE_MIN, RATE_STEP, YEARS_MAX, YEARS_MIN, YEARS_STEP } from './constants';
import { formatMoney } from './schedule';
import { Stepper } from './Stepper';
import type { LoanProps } from './types';
import { useLogic } from './useLogic';

/** A loan calculator: monthly payment, total interest, and how each year splits between interest and the loan. */
export function Loan({ block }: LoanProps) {
  const { strings, rate, setRate, years, setYears, schedule, biggestYear, turningYear } = useLogic(block);

  return (
    <figure className="panel vis">
      <figcaption className="vis-head">
        <Icon name="calculator" size={18} />
        {block.title}
      </figcaption>

      <div className="kpis">
        <div>
          <span className="cap">{strings.monthly}</span>
          <b className="kpi">{formatMoney(schedule.monthly, block.currency)}</b>
        </div>
        <div>
          <span className="cap">{strings.interestTotal}</span>
          <b className="kpi">{formatMoney(schedule.interest, block.currency)}</b>
        </div>
      </div>

      <div className="loan-chart" role="img" aria-label={strings.loanAria(years)}>
        {schedule.perYear.map((year, index) => (
          <span
            key={index}
            className="loan-col"
            style={{ height: `${((year.interest + year.principal) / biggestYear) * 100}%` }}
          >
            <i className="loan-int" style={{ flexGrow: year.interest }} />
            <i className="loan-pr" style={{ flexGrow: year.principal }} />
          </span>
        ))}
      </div>

      <div className="loan-legend">
        <span>
          <i className="loan-int" /> {strings.interest}
        </span>
        <span>
          <i className="loan-pr" /> {strings.paysOff}
        </span>
        <span className="cap">{strings.years(years)}</span>
      </div>

      <div className="loan-ctls">
        <Stepper
          label={strings.rate}
          value={rate}
          step={RATE_STEP}
          min={RATE_MIN}
          max={RATE_MAX}
          unit="%"
          onChange={setRate}
        />
        <Stepper
          label={strings.yearsLabel}
          value={years}
          step={YEARS_STEP}
          min={YEARS_MIN}
          max={YEARS_MAX}
          unit=""
          onChange={setYears}
        />
      </div>

      <p className="vis-cap">
        {turningYear > 0 ? strings.flip(turningYear + 1) : ''}
        {block.caption}
      </p>
    </figure>
  );
}
