import { NextRequest, NextResponse } from "next/server";

// Receives Content-Security-Policy-Report-Only violation reports (both the
// legacy report-uri POST body and the newer report-to/Reporting API shape)
// and logs them to the server console — picked deliberately over a DB table
// + admin UI, since this is only meant for the temporary calibration phase
// before a real enforcing CSP ships. Logs land in Vercel's Function Logs.
export async function POST(req: NextRequest) {
  try {
    const raw = await req.text();
    // Capped — a report body is normally small, but nothing here should be
    // able to blow up a log line.
    console.error("[csp-report]", raw.slice(0, 4000));
  } catch (err) {
    console.error("[csp-report] failed to read report body:", err);
  }
  return new NextResponse(null, { status: 204 });
}
