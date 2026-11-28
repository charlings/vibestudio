import Link from 'next/link';
import { Icon } from '@/components/ui/Icon';
import { contactHref } from '@/content/enquiry';
import type { Service, ServiceGroup } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './ServiceRow.module.css';

/**
 * One service (spec 6.5). The whole row is one link to the contact form with a chip preselected.
 * Rows are at least 88 px tall; from 768 px they are numbered 01 to 08.
 */
export function ServiceRow({ service, number }: { service: Service; number: number }) {
  return (
    <li className={styles.item}>
      <Link href={contactHref(service.enquiry)} className={cx('hv-card', styles.row)}>
        <span className={styles.num} aria-hidden="true">
          {String(number).padStart(2, '0')}
        </span>
        <span className={styles.tile}>
          <Icon name={service.icon} size={26} className={styles.icon} />
        </span>
        <span className={styles.text}>
          <span className={cx('display', styles.name)}>{service.name}</span>
          <span className={styles.desc}>{service.description}</span>
        </span>
        <Icon name="arrow" size={18} className={styles.arrow} />
      </Link>
    </li>
  );
}

/** A labelled group: Creative Solutions or Creative Studios. `start` is the number of its first row. */
export function ServiceGroupList({ group, start, headingId }: { group: ServiceGroup; start: number; headingId: string }) {
  return (
    <div className={styles.group}>
      <div className={styles.groupHead}>
        <h3 id={headingId} className={cx('display', styles.groupTitle)}>
          {group.name}
        </h3>
        <span className={cx('label', styles.count)}>{group.services.length} services</span>
      </div>
      <ul aria-labelledby={headingId}>
        {group.services.map((service, i) => (
          <ServiceRow key={service.name} service={service} number={start + i} />
        ))}
      </ul>
    </div>
  );
}
