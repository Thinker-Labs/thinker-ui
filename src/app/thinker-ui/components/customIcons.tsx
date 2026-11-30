import type { LucideIcon } from 'lucide-react';

/**
 * Hand-drawn glyphs for the few components the stock set renders ambiguously at 15px.
 * Same contract as the lucide icons they replace: 24x24 grid, no fill, currentColor,
 * round caps and joins, stroke weight from the call site (1.7 in the tree).
 */
type IconProps = {
  size?: number;
  strokeWidth?: number;
  className?: string;
  'aria-hidden'?: boolean | 'true' | 'false';
};

function Glyph({ size = 24, strokeWidth = 2, className, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden={rest['aria-hidden']}
    >
      {children}
    </svg>
  );
}

/** A switch: pill with the thumb parked at the right edge, so it cannot read as an eye. */
export const SwitchGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="3" y="7" width="18" height="10" rx="5" />
    <circle cx="16" cy="12" r="2.4" />
  </Glyph>
)) as unknown as LucideIcon;

/** A dock: a bar along the bottom carrying three pips. */
export const DockGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="2.5" y="12.5" width="19" height="8" rx="4" />
    <circle cx="8" cy="16.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="16.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="16.5" r="1" fill="currentColor" stroke="none" />
    <path d="M8.5 7.5h7" opacity="0.4" />
  </Glyph>
)) as unknown as LucideIcon;

/** Fanned cards: three sheets pivoting on the same base. */
export const CardFanGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="8.1" y="4.6" width="7.8" height="13.6" rx="2" transform="rotate(-24 12 18.2)" />
    <rect x="8.1" y="4.6" width="7.8" height="13.6" rx="2" />
    <rect x="8.1" y="4.6" width="7.8" height="13.6" rx="2" transform="rotate(24 12 18.2)" />
  </Glyph>
)) as unknown as LucideIcon;

/** Comparison: one frame split down the middle, with a mark on each side. */
export const CompareGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="3" y="4.5" width="18" height="15" rx="3" />
    <path d="M12 4.5v15" />
    <path d="M6.6 9h2.2M15.2 15h2.2" />
  </Glyph>
)) as unknown as LucideIcon;

/** Detail surface: a card with a second sheet laid over its corner. */
export const DetailGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="3" y="3.5" width="12" height="12" rx="2.6" />
    <rect x="9" y="9" width="12" height="11.5" rx="2.6" />
  </Glyph>
)) as unknown as LucideIcon;

/** Sliding tabs: a segmented track with the thumb moved off centre. */
export const SlidingTabsGlyph: LucideIcon = ((p: IconProps) => (
  <Glyph {...p}>
    <rect x="3" y="5" width="18" height="7" rx="3.5" />
    <path d="M9.4 8.5H18" />
    <path d="M3 8.5h2.6" opacity="0.45" />
    <path d="M7.5 17.5h9" />
    <path d="M13.6 15.4 15.7 17.5l-2.1 2.1" />
  </Glyph>
)) as unknown as LucideIcon;
