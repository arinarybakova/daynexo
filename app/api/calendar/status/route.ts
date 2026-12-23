import {
  googleCalendarConfig,
  readCalendarSession,
} from "@/lib/google-calendar";

export async function GET() {
  const config = googleCalendarConfig();
  const session = await readCalendarSession();

  return Response.json({
    configured: config.configured,
    connected: Boolean(session.accessToken || session.refreshToken),
    redirectUri: config.configured ? config.redirectUri : "",
  });
}
