import type { ICONS } from '@/lib/icons.gen';

export type IconName = keyof typeof ICONS;

export type IconProps = {
  name: IconName;
  /** Width and height in pixels. */
  size?: number;
  className?: string;
};
