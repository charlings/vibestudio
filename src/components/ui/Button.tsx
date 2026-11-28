import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './Icon';
import styles from './Button.module.css';

type Kind = 'primary' | 'outline';
/** s: 44 px (share row). m: 48 px (mobile). l: 52 px (desktop). auto: m, then l from 1024 px. header: s, then l from 1024 px. form: the submit button. */
type Size = 's' | 'm' | 'l' | 'auto' | 'header' | 'form';

interface Base {
  kind?: Kind;
  size?: Size;
  full?: boolean;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

type AnchorProps = Base & { href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className' | 'children'>;
type ButtonElProps = Base & { href?: undefined } & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'>;

export function isExternal(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

/** Primary and secondary buttons (spec 6.2). Labels say what happens and are always capitals. */
export function Button(props: AnchorProps | ButtonElProps) {
  const { kind = 'primary', size = 'auto', full = false, arrow = false, className, children, ...rest } = props;
  const cls = cx(styles.btn, styles[kind], styles[size], full && styles.full, className);
  const content = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={16} className={styles.arrow} />}
    </>
  );

  if ('href' in props && props.href !== undefined) {
    const { href, ...anchorRest } = rest as Omit<AnchorProps, keyof Base | 'href'> & { href?: string };
    void href;
    const target = props.href;
    if (target.startsWith('/') && !target.startsWith('//')) {
      return (
        <Link href={target} className={cls} {...anchorRest}>
          {content}
        </Link>
      );
    }
    const external = isExternal(target);
    return (
      <a
        href={target}
        className={cls}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        {...anchorRest}
      >
        {content}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = rest as Omit<ButtonElProps, keyof Base>;
  return (
    <button type={type} className={cls} {...buttonRest}>
      {content}
    </button>
  );
}
