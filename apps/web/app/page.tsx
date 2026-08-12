import { greeting } from '@/lib/greeting';

export default function Home() {
  return (
    <main>
      <h1>{greeting('world')}</h1>
      <p>
        This is the web app of the agentic base template. See <code>docs/</code> to learn how it is
        built.
      </p>
    </main>
  );
}
