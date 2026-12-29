# Commercial Pulse

This is the isolated destination shell for reviewed commercial route families from `apps/pulse`.

## Closed by default

Every request returns a maintenance response unless all of these are true:

- `PULSE_DEPLOYMENT_ROLE=commercial-isolated`
- `PULSE_COMMERCIAL_ACCESS_MODE=enabled`
- In production, `PULSE_COMMERCIAL_PRODUCTION_APPROVED=true`

These flags do not make commercial hosting eligible for Vercel Hobby. Keep the service on a commercially permitted host/plan while active. A project pause remains the hosting-level off switch.

## Extraction boundary

The only extracted route so far is the static IABS public disclosure. There are no database clients, provider credentials, callbacks, or cron schedules. Extract each additional reviewed route family with its dependencies and acceptance evidence. Do not copy environment variables from the mixed `apps/pulse` project. Do not attach business domains or deploy until the migration and rollback gates in `docs/COMMERCIAL_SERVICE_BOUNDARY_PLAN_2026-12-10.md` are accepted.

The IABS disclosure route has been copied with its public disclosure JSON and PDF. It is listed in `service-manifest.json`, but `publiclyEnabledRoutes` remains empty, so the request gate continues to return maintenance responses. The existing production route and legal links have not changed.
