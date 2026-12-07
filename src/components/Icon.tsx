import { ICONS } from '@/lib/icons.gen';

export type IconName = keyof typeof ICONS;

/** Phosphor Duotone icon, sized by --ic like in the Aspect design system. Decorative: text carries the meaning. */
export function Icon({ name, size = 20, className = 'ic' }: { name: IconName; size?: number; className?: string }) {
  return (
    <span
      className={className}
      {...{ weight: 'duotone' }}
      aria-hidden="true"
      style={{ '--ic': `${size}px` } as React.CSSProperties}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 256 256"
        width="1em"
        height="1em"
        fill="currentColor"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: ICONS[name] }}
      />
    </span>
  );
}
