/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output produces a minimal server bundle for the Docker image.
  output: 'standalone',
  // instrumentation.ts is stable since Next 15 — no config flag needed; the
  // file is picked up automatically for OpenTelemetry init.
};

export default nextConfig;
