import Link from 'next/link';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './Icon';
import { isExternal } from './Button';
import styles from './Chip.module.css';

interface Base {
  selected?: boolean;
  /** 13 px type, 12 px side padding: the social chips */
  small?: boolean;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

type LinkChip = Base & { href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className' | 'children'>;
type ButtonChip = Base & { href?: undefined; onClick: () => void } & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children' | 'onClick'>;
type StaticChip = Base & { href?: undefined; onClick?: undefined };

/**
 * Chips (spec 6.7 and 6.8): at least 44 px tall. A link, a toggle button, or a plain tag.
 * The selected chip is filled red; hover turns the border text-1.
 */
export function Chip(props: LinkChip | ButtonChip | StaticChip) {
  const { selected = false, small = false, arrow = false, className, children, ...rest } = props;
  const cls = cx(styles.chip, small && styles.small, selected && styles.selected, className);
  const content = (
    <>
      {children}
      {arrow && <Icon name="arrow" size={14} />}
    </>
  );

  if (props.href !== undefined) {
    const { href, ...anchorRest } = rest as { href: string } & Omit<ComponentPropsWithoutRef<'a'>, 'href'>;
    if (href.startsWith('/') && !href.startsWith('//')) {
      return (
        <Link href={href} className={cls} aria-current={selected ? 'true' : undefined} {...anchorRest}>
          {content}
        </Link>
      );
    }
    const external = isExternal(href);
    return (
      <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...anchorRest}>
        {content}
        {external && <span className="sr-only"> (opens in a new tab)</span>}
      </a>
    );
  }

  if (props.onClick) {
    const { onClick, ...buttonRest } = rest as { onClick: () => void } & Omit<ComponentPropsWithoutRef<'button'>, 'onClick'>;
    return (
      <button type="button" className={cls} aria-pressed={selected} onClick={onClick} {...buttonRest}>
        {content}
      </button>
    );
  }

  return <span className={cx(cls, styles.static)}>{content}</span>;
}
