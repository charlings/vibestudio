import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Eyebrow } from './Eyebrow';
import { PageShell } from './PageShell';
import styles from './StatusPage.module.css';

interface Props {
  /** A large outlined number behind the title, for example 404 */
  code?: string;
  eyebrow: string;
  title: string;
  text: string;
  /** Buttons: one primary action and any outline links */
  children: ReactNode;
}

/** The frame for the 404 and error pages: an outlined code, a heading, one sentence and a few ways out. */
export function StatusPage({ code, eyebrow, title, text, children }: Props) {
  return (
    <PageShell>
      <div className={styles.wrap}>
        {code && (
          <p className={cx('display', styles.code)} aria-hidden="true">
            {code}
          </p>
        )}
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className={cx('display', styles.title)}>{title}</h1>
        <p className={cx('body', 'body-lead', styles.text)}>{text}</p>
        <div className={styles.actions}>{children}</div>
      </div>
    </PageShell>
  );
}
