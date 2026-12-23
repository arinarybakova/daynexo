import { NextResponse } from "next/server";
import {
  googleAuthorizeUrl,
  googleCalendarConfig,
  saveOAuthState,
} from "@/lib/google-calendar";

export async function GET(request: Request) {
  const config = googleCalendarConfig();

  if (!config.configured) {
    return NextResponse.redirect(new URL("/settings?calendar=unconfigured", new URL(request.url).origin));
  }

  const state = crypto.randomUUID();
  await saveOAuthState(state);
  return NextResponse.redirect(googleAuthorizeUrl(state));
}
