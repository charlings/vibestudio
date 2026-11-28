import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { Section, SectionHead } from '@/components/ui/Section';
import { ServiceGroupList } from '@/components/cards/ServiceRow';
import { contactHref } from '@/content/enquiry';
import { servicesCopy } from '@/content/services';
import type { ServiceGroup } from '@/content/types';
import styles from './ServicesBlock.module.css';

/**
 * Services (spec 8.1 and 6.5): two labelled groups of rows, numbered 01 to 08 from tablet up.
 * On mobile the section ends with a "Not sure where to start?" panel.
 */
export function ServicesBlock({ groups }: { groups: ServiceGroup[] }) {
  let start = 1;
  return (
    <Section id="services" snap aria-labelledby="services-title">
      <SectionHead
        eyebrow={servicesCopy.eyebrow}
        title={servicesCopy.title}
        id="services-title"
        right={<p className={styles.intro}>{servicesCopy.intro}</p>}
      />
      {groups.map((group, i) => {
        const first = start;
        start += group.services.length;
        return <ServiceGroupList key={group.name} group={group} start={first} headingId={`services-group-${i}`} />;
      })}
      <Panel as="div" className={styles.help}>
        <h3 className={`display ${styles.helpTitle}`}>{servicesCopy.help.title}</h3>
        <p className={`body ${styles.helpText}`}>{servicesCopy.help.text}</p>
        <div className={styles.helpAction}>
          <Button href={contactHref()} full arrow>
            Start a project
          </Button>
        </div>
      </Panel>
    </Section>
  );
}
