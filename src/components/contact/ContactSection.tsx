import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { TrackClick } from '@/components/ui/TrackClick';
import { site } from '@/content/site';
import type { EnquiryType, IconName } from '@/content/types';
import { cx } from '@/lib/cx';
import styles from './ContactSection.module.css';

interface RowProps {
  icon: IconName;
  label: string;
  value: string;
  href: string;
  external?: boolean;
}

function ContactRow({ icon, label, value, href, external }: RowProps) {
  return (
    <a
      href={href}
      className={styles.row}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      <Icon name={icon} size={22} className={styles.rowIcon} />
      <span className={styles.rowText}>
        <span className={cx('label', styles.rowLabel)}>{label}</span>
        <span className={styles.rowValue}>{value}</span>
      </span>
      <Icon name="arrow" size={16} className={styles.rowArrow} />
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

interface Props {
  /** The home Contact block is an h2. The Contact page uses the same block with an h1 */
  level?: 1 | 2;
  defaultType?: EnquiryType;
  artist?: string;
  id?: string;
}

/**
 * Contact block (spec 8.1 and 8.7): heading, the enquiry form, then direct phone, email and WhatsApp rows and the socials.
 * Mobile stacks them in that order. From 1024 px the heading and direct rows sit left and the form sits right.
 */
export function ContactBlock({ level = 2, defaultType, artist, id = 'contact-title' }: Props) {
  const Heading = level === 1 ? 'h1' : 'h2';
  return (
    <div className={styles.grid}>
      <div className={styles.head}>
        <Eyebrow>Let’s play</Eyebrow>
        <Heading id={id} className={cx('display', styles.title)}>
          Start a project
        </Heading>
        <p className={cx('body', 'body-lead', styles.lead)}>Tell us what you need and we will come back to you.</p>
      </div>

      <div className={styles.form}>
        <EnquiryForm
          defaultType={defaultType}
          artist={artist}
          phone={site.phone}
          whatsapp={site.whatsapp}
        />
      </div>

      <div className={styles.direct}>
        <p className={cx('label', styles.directLabel)}>Or reach us directly</p>
        <div className={styles.rows}>
          <ContactRow icon="phone" label="Call" value={site.phone.label} href={site.phone.href} />
          <ContactRow icon="mail" label="Email" value={site.email} href={`mailto:${site.email}`} />
          <TrackClick event="whatsapp_click">
            <ContactRow icon="chat" label="WhatsApp" value="Message us" href={site.whatsapp} external />
          </TrackClick>
        </div>
        <p className={cx('label', styles.followLabel)}>Follow {site.handle}</p>
        <div className={styles.socials}>
          {site.socials.map((s) => (
            <Chip key={s.label} href={s.href} small>
              {s.label}
            </Chip>
          ))}
        </div>
      </div>
    </div>
  );
}
