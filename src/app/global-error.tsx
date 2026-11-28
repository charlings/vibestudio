'use client';

/**
 * Last-resort boundary for errors in the root layout itself. It replaces the whole document,
 * so it carries its own html and body and plain inline styles (no fonts or stylesheets can be assumed).
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          gap: 16,
          padding: 24,
          background: '#090909',
          color: '#F1F0EE',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
        }}
      >
        <p style={{ margin: 0, color: '#FE3A48', letterSpacing: '0.14em', textTransform: 'uppercase', fontSize: 12, fontWeight: 500 }}>
          Something went wrong
        </p>
        <h1 style={{ margin: 0, fontSize: 40, lineHeight: 1, textTransform: 'uppercase', letterSpacing: '0.03em' }}>We hit a snag</h1>
        <p style={{ margin: 0, maxWidth: 480, color: '#D2D1CF', lineHeight: 1.55 }}>
          The site did not load as it should. Try again, or call +27 81 756 0362.
        </p>
        <button
          type="button"
          onClick={reset}
          style={{
            minHeight: 48,
            padding: '0 20px',
            border: '1px solid #E11B2D',
            background: '#E11B2D',
            color: '#fff',
            fontSize: 16,
            fontWeight: 600,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Try again
        </button>
      </body>
    </html>
  );
}
