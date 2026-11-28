import { Button } from '@/components/ui/Button';
import { ImageSlot } from '@/components/ui/ImageSlot';
import { Section, SectionHead } from '@/components/ui/Section';
import { aboutHome } from '@/content/about';
import { site } from '@/content/site';
import styles from './AboutBlock.module.css';

/** Home About block (spec 8.1): heading, the existing copy, a More about us button and a photo distinct from the hero. */
export function AboutBlock() {
  return (
    <Section id="about" tone="alt" snap aria-labelledby="about-title">
      <div className={styles.grid}>
        <div className={styles.copy}>
          <SectionHead eyebrow={aboutHome.eyebrow} title={aboutHome.title} id="about-title" tight />
          <p className={`body body-lead ${styles.lead}`}>{aboutHome.copy}</p>
          <p className={`body ${styles.owner}`}>{site.ownership}</p>
          <div className={styles.cta}>
            <Button href="/about" kind="outline" arrow>
              More about us
            </Button>
          </div>
        </div>
        <div className={styles.media}>
          <ImageSlot
            ratio="4 / 3"
            kind="Photo · 4:3"
            subject={aboutHome.photoSubject}
            variant={2}
            image={aboutHome.photo}
            sizes="(min-width: 1024px) 528px, 100vw"
          />
        </div>
      </div>
    </Section>
  );
}
