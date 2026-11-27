import { HUGEICON_PAIRS, type IconName } from '../data/rustRepoFiles';

interface HugeIconProps {
  name: IconName;
  solid?: boolean;
  size?: number;
  className?: string;
}

const SVG_MAP: Record<IconName, { stroke: string; solid: string }> = HUGEICON_PAIRS.reduce(
  (acc, item) => {
    acc[item.name] = {
      stroke: item.strokeSvg.replaceAll('#FFFFFF', 'currentColor'),
      solid: item.solidSvg.replaceAll('#FFFFFF', 'currentColor'),
    };
    return acc;
  },
  {} as Record<IconName, { stroke: string; solid: string }>,
);

/**
 * Renders the exact bundled Hugeicons SVG assets from tft-lite-launcher/assets/icons/.
 * Dynamically selects the -solid.svg variant for active/confirmed states and -stroke.svg for idle states.
 */
export function HugeIcon({ name, solid = false, size = 18, className = '' }: HugeIconProps) {
  const variant = solid ? 'solid' : 'stroke';
  const rawSvg = SVG_MAP[name][variant];

  return (
    <span
      aria-hidden="true"
      data-icon={`${name}-${variant}`}
      className={`inline-flex items-center justify-center shrink-0 [&>svg]:w-full [&>svg]:h-full ${className}`}
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: rawSvg }}
    />
  );
}
