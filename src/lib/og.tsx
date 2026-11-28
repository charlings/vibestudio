import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';

/**
 * Share images (spec 15: every page has its own). One 1200 x 630 card in the Stage Light system:
 * black ground, a red haze from the top right with two faint beams (the same recipe as the image placeholders),
 * the VIBE logo top left, a red rule, the page title in Teko capitals and the domain.
 * The cards are flat colour on purpose: each one is 50 to 80 KB, well under the roughly 300 KB WhatsApp accepts,
 * where a photograph rendered as PNG is 500 KB or more. next/og reads TTF, OTF and WOFF (not WOFF2), so the two
 * fonts it needs are kept as .woff next to the web fonts in src/app/fonts.
 */
export const OG_SIZE = { width: 1200, height: 630 } as const;

const fontDir = path.join(process.cwd(), 'src', 'app', 'fonts');

/** The horizontal logo (public/brand), as a data URI: next/og draws SVG images from one. Read once per build. */
const LOGO = { w: 267, h: 76 } as const;
let logoUri: Promise<string> | undefined;
function loadLogo(): Promise<string> {
  logoUri ??= readFile(path.join(process.cwd(), 'public', 'brand', 'vibe-logo-horizontal.svg')).then(
    (svg) => `data:image/svg+xml;base64,${svg.toString('base64')}`,
  );
  return logoUri;
}

async function loadFonts() {
  const [teko, roboto] = await Promise.all([
    readFile(path.join(fontDir, 'teko-latin-700-normal.woff')),
    readFile(path.join(fontDir, 'roboto-latin-500-normal.woff')),
  ]);
  return [
    { name: 'Teko', data: teko, weight: 700 as const, style: 'normal' as const },
    { name: 'Roboto', data: roboto, weight: 500 as const, style: 'normal' as const },
  ];
}

/** Longer titles get a smaller size so they stay inside the frame: at most four lines, whatever the title. */
function titleSize(title: string): number {
  const n = title.length;
  if (n <= 20) return 152;
  if (n <= 25) return 128;
  if (n <= 44) return 108;
  if (n <= 62) return 88;
  return 80;
}

/** Keep the longest post titles to four lines at the smallest size. */
function fit(title: string): string {
  return title.length > 84 ? `${title.slice(0, 81).trimEnd()}…` : title;
}

/** The same three beam sets as the image placeholders, chosen from the title so neighbouring cards differ. */
const BEAMS = [
  'linear-gradient(112deg, rgba(225,27,45,0) 36%, rgba(225,27,45,0.16) 44%, rgba(225,27,45,0) 52%), linear-gradient(98deg, rgba(225,27,45,0) 58%, rgba(225,27,45,0.10) 65%, rgba(225,27,45,0) 72%)',
  'linear-gradient(68deg, rgba(225,27,45,0) 30%, rgba(225,27,45,0.14) 38%, rgba(225,27,45,0) 46%), linear-gradient(82deg, rgba(225,27,45,0) 52%, rgba(225,27,45,0.08) 60%, rgba(225,27,45,0) 68%)',
  'linear-gradient(122deg, rgba(225,27,45,0) 18%, rgba(225,27,45,0.12) 26%, rgba(225,27,45,0) 34%), linear-gradient(104deg, rgba(225,27,45,0) 60%, rgba(225,27,45,0.12) 68%, rgba(225,27,45,0) 76%)',
] as const;

export interface OgCard {
  /** Small red label above the title */
  eyebrow: string;
  title: string;
  /** Quiet line under the title, for example a date or a role */
  meta?: string;
}

export async function renderOg({ eyebrow, title, meta }: OgCard): Promise<ImageResponse> {
  const [fonts, logo] = await Promise.all([loadFonts(), loadLogo()]);
  const text = fit(title);
  const beams = BEAMS[[...title].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 3];
  const fill = `radial-gradient(70% 110% at 100% 0%, rgba(225,27,45,0.42), rgba(225,27,45,0) 68%), ${beams}, linear-gradient(180deg, #15151B 0%, #090909 100%)`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          background: '#090909',
          color: '#F1F0EE',
          fontFamily: 'Teko',
        }}
      >
        <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', backgroundImage: fill }} />

        {/* Frame hairline */}
        <div
          style={{
            position: 'absolute',
            top: 28,
            left: 28,
            width: 1144,
            height: 574,
            display: 'flex',
            border: '1px solid rgba(241,240,238,0.14)',
          }}
        />

        <div
          style={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            height: '100%',
            padding: '68px 80px 64px',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', flex: 'none' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={LOGO.w} height={LOGO.h} alt="" />
          </div>

          {/* Title block */}
          <div style={{ display: 'flex', flexDirection: 'column', maxWidth: 980 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 22 }}>
              <div style={{ display: 'flex', width: 48, height: 4, background: '#E11B2D' }} />
              <div
                style={{
                  display: 'flex',
                  fontFamily: 'Roboto',
                  fontWeight: 500,
                  fontSize: 22,
                  letterSpacing: '0.18em',
                  color: '#FE3A48',
                }}
              >
                {eyebrow.toUpperCase()}
              </div>
            </div>
            <div style={{ display: 'flex', fontSize: titleSize(text), lineHeight: 0.92, letterSpacing: '0.02em' }}>
              {text.toUpperCase()}
            </div>
            {meta ? (
              <div
                style={{
                  display: 'flex',
                  marginTop: 26,
                  fontFamily: 'Roboto',
                  fontWeight: 500,
                  fontSize: 24,
                  letterSpacing: '0.08em',
                  color: '#D2D1CF',
                }}
              >
                {meta}
              </div>
            ) : (
              /* No meta line: keep the same space so a long last line never runs into the domain at bottom right */
              <div style={{ display: 'flex', height: 50 }} />
            )}
          </div>
        </div>

        {/* Domain, bottom right */}
        <div
          style={{
            position: 'absolute',
            right: 80,
            bottom: 64,
            display: 'flex',
            fontFamily: 'Roboto',
            fontWeight: 500,
            fontSize: 20,
            letterSpacing: '0.2em',
            color: '#9A9AA0',
          }}
        >
          VIBESTUDIOS.CO.ZA
        </div>
      </div>
    ),
    { ...OG_SIZE, fonts },
  );
}
