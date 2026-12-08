'use client';
import { Icon } from '../../Icon';
import { StagePhoto } from './StagePhoto';
import type { RoadmapProps } from './types';
import { useLogic } from './useLogic';

/** A project's stages in order: goal, rough time, what to get. Each stage opens its own detailed guide on request. */
export function Roadmap({ block }: RoadmapProps) {
  const { strings, actions, isWritten } = useLogic();

  return (
    <figure className="panel vis roadmap">
      <figcaption className="vis-head">
        <Icon name="path" size={18} />
        {block.title}
        <span className="vis-meta">{strings.stages(block.items.length)}</span>
      </figcaption>

      <ol className="steps">
        {block.items.map((item, index) => (
          <li key={index} className={`step${isWritten(index) ? ' written' : ''}`}>
            <span className="step-n">{isWritten(index) ? <Icon name="check-bold" size={16} /> : index + 1}</span>
            <div className="step-body">
              <div className="road-head">
                <div>
                  <b className="step-title">
                    {item.title}
                    {item.time && <span className="xp">{item.time}</span>}
                  </b>
                  <p className="road-goal">{item.goal}</p>
                </div>
                {item.photo && <StagePhoto query={item.photo} alt={item.title} />}
              </div>
              {item.need && <p className="road-need cap">{strings.toGet(item.need)}</p>}
              {actions && (
                <button className="btn sec road-open" onClick={() => actions.onOpen(index)}>
                  {isWritten(index) ? strings.openStageAgain : strings.openStage}
                </button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
