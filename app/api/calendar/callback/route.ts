import { NextResponse } from "next/server";
import {
  exchangeAuthorizationCode,
  googleCalendarConfig,
  readCalendarSession,
  saveCalendarSession,
} from "@/lib/google-calendar";

function settingsRedirect(query: string, request: Request) {
  const origin = new URL(request.url).origin;
  return NextResponse.redirect(new URL(`/settings?${query}`, origin));
}

export async function GET(request: Request) {
  const config = googleCalendarConfig();
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");
  const session = await readCalendarSession();

  if (!config.configured) {
    return settingsRedirect("calendar=unconfigured", request);
  }

  if (error || !code || !state || state !== session.state) {
    return settingsRedirect("calendar=failed", request);
  }

  try {
    const tokens = await exchangeAuthorizationCode(code);
    if (!tokens.access_token) {
      return settingsRedirect("calendar=failed", request);
    }

    await saveCalendarSession({
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresIn: tokens.expires_in,
    });
    return settingsRedirect("calendar=connected", request);
  } catch {
    return settingsRedirect("calendar=failed", request);
  }
}
