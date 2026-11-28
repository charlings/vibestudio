import fs from 'node:fs';
import path from 'node:path';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { site } from '@/content/site';
import styles from './PartnersStrip.module.css';

const LOGO_TYPES = ['svg', 'png', 'webp'] as const;

/**
 * The logo for a partner, when its file is in public/partners (looked up when the page is built).
 * Drop `spotify.svg`, `apple-music.svg` and so on into that folder and rebuild: no code changes. A file with the same
 * name replaces the one that is there, so the official artwork can take over from the stand-ins that ship.
 */
function logoFor(id: string): string | undefined {
  for (const ext of LOGO_TYPES) {
    if (fs.existsSync(path.join(process.cwd(), 'public', 'partners', `${id}.${ext}`))) return `/partners/${id}.${ext}`;
  }
  return undefined;
}

/**
 * Our partners (spec 8.1): the five listening platforms, each shown by its logo. The name is the image's alt text, so a
 * screen reader still hears it. A platform with no logo file yet falls back to its name in display type (today that is
 * Amazon Music: no open icon set has its mark). Two across on a phone, three on a tablet (the last row centred), five
 * from 1024 px.
 */
export function PartnersStrip() {
  if (site.partners.length === 0) return null;
  return (
    <section aria-labelledby="partners-title" className={styles.strip}>
      <div className={`container ${styles.inner}`}>
        <Eyebrow as="h2" id="partners-title">
          Our partners
        </Eyebrow>
        <ul className={styles.logos}>
          {site.partners.map((p) => {
            const logo = logoFor(p.id);
            return (
              <li key={p.id} className={styles.logo}>
                {logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logo} alt={p.name} height={32} loading="lazy" decoding="async" className={styles.img} />
                ) : (
                  <span className={`display ${styles.wordmark}`}>{p.name}</span>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
