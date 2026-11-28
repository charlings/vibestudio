import type { IconName } from '@/content/types';

/** Outline icons, 24 px grid, 1.75 px stroke, drawn in currentColor (spec section 6.5). */
const PATHS: Record<IconName | 'arrow', string> = {
  talent: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/>',
  events: '<path d="M3 7h18v3.2a1.8 1.8 0 0 0 0 3.6V17H3v-3.2a1.8 1.8 0 0 0 0-3.6z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  digital: '<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M10 8l5 3-5 3z"/><path d="M8 20h8M12 16v4"/>',
  film: '<rect x="3" y="10" width="18" height="10"/><path d="M3 10l2.6-5h4L7 10M10.5 10l2.6-5h4L14.5 10M18 10l2.4-4.6"/>',
  podcast: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4" height="7"/><rect x="17" y="14" width="4" height="7"/>',
  record: '<path d="M4 10v4M8 6v12M12 3v18M16 7v10M20 10v4"/>',
  photo: '<path d="M3 8h4l2-3h6l2 3h4v12H3z"/><circle cx="12" cy="14" r="3.5"/>',
  stream: '<circle cx="12" cy="12" r="2"/><path d="M8 8a5.7 5.7 0 0 0 0 8M16 8a5.7 5.7 0 0 1 0 8M5.2 5.2a9.7 9.7 0 0 0 0 13.6M18.8 5.2a9.7 9.7 0 0 1 0 13.6"/>',
  menu: '<path d="M4 8h16M4 16h10"/>',
  close: '<path d="M5 5l14 14M19 5L5 19"/>',
  phone: '<path d="M6 3h3l2 5-2.2 1.4a11 11 0 0 0 5.8 5.8L16 13l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2z"/>',
  mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3 7l9 6 9-6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  play: '<path d="M8 5l11 7-11 7z"/>',
  copy: '<rect x="8" y="8" width="12" height="12"/><path d="M4 16V4h12"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
};

interface IconProps {
  name: IconName | 'arrow';
  size?: number;
  /** Stroke width. Arrows and the menu glyphs use 2, everything else 1.75 */
  strokeWidth?: number;
  className?: string;
}

export function Icon({ name, size = 24, strokeWidth, className }: IconProps) {
  const sw = strokeWidth ?? (name === 'arrow' ? 2 : 1.75);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ flex: 'none', display: 'block' }}
      dangerouslySetInnerHTML={{ __html: PATHS[name] }}
    />
  );
}
