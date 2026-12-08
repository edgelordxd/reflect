import { Logo } from '../../Logo';
import type { QuestionSkeletonProps } from './types';

/** While the first question is being written: the logo at work and the shape of a question with three options. */
export function QuestionSkeleton({ label }: QuestionSkeletonProps) {
  return (
    <div className="q-load" aria-busy="true">
      <div className="q-think">
        <Logo size={48} busy />
        <span className="cap">{label}</span>
      </div>

      <div className="m-skel skel-q" />
      <div className="m-skel skel-why" />
      {[0, 1, 2].map((index) => (
        <div key={index} className="m-skel skel-opt" />
      ))}
    </div>
  );
}
