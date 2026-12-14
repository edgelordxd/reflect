import { Icon } from '@/components/Icon';
import { Logo } from '@/components/Logo';
import { SCORE_FORMAT, SCORE_MAX } from '../constants';
import type { DeckSlide } from '../types';

/** One slide, laid out by its kind. Few elements per slide: a small eyebrow, a big title, a short body. */
export function Slide({ slide }: { slide: DeckSlide }) {
  switch (slide.kind) {
    case 'title':
      return (
        <div className="dk-slide dk-title">
          <Logo size={112} />
          <h1>{slide.title}</h1>
          <p className="dk-tagline">{slide.tagline}</p>
          <p className="dk-byline">{slide.byline}</p>
        </div>
      );

    case 'flow':
      return (
        <div className="dk-slide">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          <ol className="dk-flow">
            {slide.steps.map((step, stepIndex) => (
              <li key={step.head} style={{ '--i': stepIndex } as React.CSSProperties}>
                <Icon name={step.icon} size={32} />
                <b>{step.head}</b>
                <span className="dk-sub">{step.text}</span>
              </li>
            ))}
          </ol>
        </div>
      );

    case 'statement':
      return (
        <div className="dk-slide dk-statement">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          {slide.text && <p className="dk-text">{slide.text}</p>}
          {slide.source && (
            <a className="dk-source" href={slide.source.href} target="_blank" rel="noreferrer">
              {slide.source.label}
            </a>
          )}
        </div>
      );

    case 'points': {
      const List = slide.numbered ? 'ol' : 'ul';
      return (
        <div className="dk-slide side">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          <List className={`dk-points${slide.numbered ? ' numbered' : ''}`}>
            {slide.points.map((point, pointIndex) => (
              <li key={point.head} style={{ '--i': pointIndex } as React.CSSProperties}>
                <b>{point.head}</b>
                {point.text && <span>{point.text}</span>}
              </li>
            ))}
          </List>
        </div>
      );
    }

    case 'compare':
      return (
        <div className="dk-slide">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          <div className="dk-columns three">
            {slide.groups.map((group, groupIndex) => (
              <section
                key={group.label}
                className={`dk-col ${group.tone}`}
                style={{ '--i': groupIndex } as React.CSSProperties}
              >
                <h3>{group.label}</h3>
                <ul>
                  {group.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      );

    case 'split':
      return (
        <div className="dk-slide">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          <div className="dk-columns">
            {slide.columns.map((column, columnIndex) => (
              <section key={column.label} className="dk-col" style={{ '--i': columnIndex } as React.CSSProperties}>
                <h3>{column.label}</h3>
                <ul>
                  {column.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      );

    case 'scores':
      return (
        <div className="dk-slide dk-scores">
          <p className="dk-eyebrow">{slide.eyebrow}</p>
          <h2>{slide.title}</h2>
          <div className="dk-runs">
            {slide.runs.map((run) => (
              <div key={run.label}>
                <b>{run.value}</b>
                <span>{run.label}</span>
              </div>
            ))}
          </div>
          <ul className="dk-bars" aria-label="Середні оцінки судді, з 5">
            {slide.scores.map((score, scoreIndex) => (
              <li
                key={score.label}
                style={{ '--p': score.value / SCORE_MAX, '--i': scoreIndex } as React.CSSProperties}
              >
                <span>{score.label}</span>
                <i aria-hidden="true" />
                <b>{SCORE_FORMAT.format(score.value)}</b>
              </li>
            ))}
          </ul>
          <p className="dk-text small">{slide.text}</p>
        </div>
      );

    case 'links':
      return (
        <div className="dk-slide dk-statement">
          <h2>{slide.title}</h2>
          <p className="dk-text">{slide.text}</p>
          <div className="dk-links">
            {slide.links.map((link) => (
              <a key={link.href} className="btn sec" href={link.href} target="_blank" rel="noreferrer">
                {link.label}
                <Icon name="arrow-right" size={20} />
              </a>
            ))}
          </div>
        </div>
      );
  }
}
