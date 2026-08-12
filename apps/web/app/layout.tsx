import type { ReactNode } from 'react';

export const metadata = {
  title: 'Agentic Base Template',
  description: 'Go services + Next.js web, postgres-is-enough, spec-driven.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
