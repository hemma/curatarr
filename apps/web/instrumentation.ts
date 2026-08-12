/**
 * Next.js instrumentation hook — the place to initialise OpenTelemetry for the
 * web app. Fill in the OTLP exporter (pointing at Grafana Cloud via the
 * OTEL_EXPORTER_OTLP_* env vars) here. See docs/observability.md.
 *
 * Kept as a no-op stub so the template builds without the OTel dependencies;
 * add `@opentelemetry/sdk-node` + the OTLP exporter and wire them in register().
 */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    // await import('./lib/otel').then((m) => m.start());
  }
}
