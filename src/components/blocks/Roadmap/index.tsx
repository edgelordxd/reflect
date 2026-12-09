'use client';
import { Icon } from '../../Icon';
import type { RoadmapProps } from './types';
import { useLogic } from './useLogic';

/** A project's stages in order: goal, rough time, what to get. Each stage opens its own detailed guide on request,
    from a small dark "Open" pill under it. */
export function Roadmap({ block }: RoadmapProps) {
  const { strings, actions, isWritten } = useLogic();

  return (
    <figure className={`panel vis roadmap${actions ? ' ready' : ''}`}>
      <figcaption className="vis-head">
        <Icon name="path" size={18} />
        {block.title}
        <span className="vis-meta">{strings.stages(block.items.length)}</span>
      </figcaption>

      <ol className="steps">
        {block.items.map((item, index) => (
          <li
            key={index}
            className={`step${isWritten(index) ? ' written' : ''}`}
            style={{ '--i': index } as React.CSSProperties}
          >
            <span className="step-n">{isWritten(index) ? <Icon name="check-bold" size={16} /> : index + 1}</span>
            <div className="step-body">
              <b className="step-title">
                {item.title}
                {item.time && <span className="xp">{item.time}</span>}
              </b>
              <p className="road-goal">{item.goal}</p>
              {item.need && <p className="road-need cap">{strings.toGet(item.need)}</p>}

              {/* In the layout from the first streamed line, so nothing jumps when the map is done and it fades in. */}
              <button
                className="road-open"
                aria-label={`${isWritten(index) ? strings.openStageAgain : strings.openStage}: ${item.title}`}
                disabled={!actions}
                onClick={() => actions?.onOpen(index)}
              >
                {isWritten(index) ? strings.openStageAgain : strings.openStageShort}
                <Icon name="arrow-right-bold" size={16} />
              </button>
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
