import type { CSSProperties } from 'react';
import { cx } from '@/lib/cx';
import styles from './Eyebrow.module.css';

interface Props {
  children: string;
  /** Draw the 24 px red rule before the text (default). Pass false for panel labels */
  rule?: boolean;
  /** Rule length in px (default 24). CSS can also set --rule, as the desktop hero does (40) */
  ruleWidth?: number;
  /** red-text (default) or the quiet grey used for meta */
  tone?: 'red' | 'muted';
  /** A div by default. Use h2 or h3 when the label is the title of a section, so the page keeps a heading outline */
  as?: 'div' | 'h2' | 'h3';
  id?: string;
  className?: string;
}

/** Small capitals label with a red rule in front of it. */
export function Eyebrow({ children, rule = true, ruleWidth, tone = 'red', as: Tag = 'div', id, className }: Props) {
  return (
    <Tag
      id={id}
      className={cx('label', styles.eyebrow, tone === 'red' && styles.red, className)}
      style={ruleWidth ? ({ '--rule': `${ruleWidth}px` } as CSSProperties) : undefined}
    >
      {rule && <span className={styles.rule} aria-hidden="true" />}
      <span>{children}</span>
    </Tag>
  );
}
