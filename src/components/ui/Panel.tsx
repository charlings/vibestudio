import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Panel.module.css';

interface PanelProps {
  as?: 'section' | 'aside' | 'div';
  className?: string;
  id?: string;
  'aria-labelledby'?: string;
  children: ReactNode;
}

/** A surface panel with the 2 px red top rule: calls to action, the vision statement, the enquiry form (spec 8.3, 8.6 and 6.8). */
export function Panel({ as: Tag = 'section', className, children, ...rest }: PanelProps) {
  return (
    <Tag className={cx(styles.panel, className)} {...rest}>
      {children}
    </Tag>
  );
}

interface CtaProps {
  title: string;
  /** Supporting sentence */
  text?: ReactNode;
  /** Buttons. They stack on mobile and sit in a row from 768 px when `row` is set */
  actions: ReactNode;
  row?: boolean;
  /** Smaller title, for panels that sit beside other content */
  compact?: boolean;
  id?: string;
  className?: string;
}

/** Title, one supporting sentence and one or two buttons. */
export function CtaPanel({ title, text, actions, row = false, compact = false, id, className }: CtaProps) {
  const titleId = id ? `${id}-title` : undefined;
  return (
    <Panel id={id} aria-labelledby={titleId} className={className}>
      <h2 id={titleId} className={cx('display', styles.title, compact && styles.compact)}>
        {title}
      </h2>
      {text && <p className={cx('body', styles.text)}>{text}</p>}
      <div className={cx(styles.actions, row && styles.row)}>{actions}</div>
    </Panel>
  );
}
