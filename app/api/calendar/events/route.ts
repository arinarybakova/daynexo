import {
  fetchPrimaryCalendarEvents,
  getValidAccessToken,
  googleCalendarConfig,
  readCalendarSession,
} from "@/lib/google-calendar";

export async function GET() {
  const config = googleCalendarConfig();
  const session = await readCalendarSession();
  const connected = Boolean(session.accessToken || session.refreshToken);

  if (!config.configured) {
    return Response.json({
      configured: false,
      connected: false,
      events: [],
      message: "Google Calendar is not configured on this server yet.",
    });
  }

  if (!connected) {
    return Response.json({
      configured: true,
      connected: false,
      events: [],
      message: "Google Calendar is not connected. No events are shown.",
    });
  }

  try {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      return Response.json({
        configured: true,
        connected: false,
        events: [],
        message: "Google Calendar needs to be connected again.",
      });
    }

    const events = await fetchPrimaryCalendarEvents(accessToken);
    return Response.json({
      configured: true,
      connected: true,
      events,
      message:
        events.length === 0
          ? "No Google Calendar events in the next 7 days."
          : "Events come from your connected Google Calendar.",
    });
  } catch {
    return Response.json({
      configured: true,
      connected: true,
      events: [],
      message: "Google Calendar could not be loaded. No events are shown.",
    });
  }
}
