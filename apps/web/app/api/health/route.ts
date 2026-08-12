// Liveness endpoint used by Fly health checks (see infra/fly/web.fly.toml).
export const dynamic = 'force-dynamic';

export function GET() {
  return Response.json({ status: 'ok' });
}
