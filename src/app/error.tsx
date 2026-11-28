'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { StatusPage } from '@/components/ui/StatusPage';

/** Route error boundary: the header and footer stay, the page body is replaced. */
export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Replace with the team's error reporting (Sentry, LogRocket and so on) when one is chosen
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      eyebrow="Something went wrong"
      title="We hit a snag"
      text="That did not load as it should. Try again, and if it keeps happening, call or message us and we will sort it out."
    >
      <Button onClick={reset}>Try again</Button>
      <Button href="/" kind="outline">
        Back to home
      </Button>
    </StatusPage>
  );
}
