/**
 * Same-origin CSRF mitigation for state-changing API endpoints.
 * Verifies that Origin (when present) matches the Host header or configured APP_URL.
 */
export function verifySameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) {
    // Non-browser API clients or same-origin SSR calls without Origin header:
    // still check sec-fetch-site if browser supplied it.
    const fetchSite = request.headers.get("sec-fetch-site");
    if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
      return false;
    }
    return true;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const requestHost = (
      request.headers.get("x-forwarded-host") ||
      request.headers.get("host") ||
      ""
    )
      .split(",")[0]
      ?.trim()
      .toLowerCase();

    if (requestHost && originHost === requestHost) {
      return true;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl) {
      const configuredHost = new URL(appUrl).host.toLowerCase();
      if (originHost === configuredHost) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}
