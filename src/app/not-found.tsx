import type { Metadata } from 'next';
import { Button } from '@/components/ui/Button';
import { StatusPage } from '@/components/ui/StatusPage';

// Next adds <meta name="robots" content="noindex"> to every not-found page itself, so none is set here
export const metadata: Metadata = {
  title: 'Page not found',
};

/** 404: say what happened in one sentence and offer the main ways back. */
export default function NotFound() {
  return (
    <StatusPage
      code="404"
      eyebrow="Page not found"
      title="That page is not here"
      text="The page may have moved, or the link may be wrong. Head back home, read the latest from the Bulletin, or tell us what you were looking for."
    >
      <Button href="/" arrow>
        Back to home
      </Button>
      <Button href="/bulletin" kind="outline">
        VIBE Bulletin
      </Button>
      <Button href="/contact" kind="outline">
        Contact us
      </Button>
    </StatusPage>
  );
}
