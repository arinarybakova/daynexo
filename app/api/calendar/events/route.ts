import {
  fetchPrimaryCalendarEvents,
  getValidAccessToken,
  googleCalendarConfig,
  readCalendarSession,
} from "@/lib/google-calendar";

function isDateValue(value: string | null): value is string {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export async function GET(request: Request) {
  const config = googleCalendarConfig();
  const session = await readCalendarSession();
  const connected = Boolean(session.accessToken || session.refreshToken);
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const range = isDateValue(from) && isDateValue(to) && from <= to ? { from, to } : undefined;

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

    const events = await fetchPrimaryCalendarEvents(accessToken, range);
    const emptyMessage = range
      ? range.from === range.to
        ? "No Google Calendar events on this day."
        : "No Google Calendar events in this date range."
      : "No Google Calendar events in the next 7 days.";

    return Response.json({
      configured: true,
      connected: true,
      events,
      message: events.length === 0 ? emptyMessage : "Events come from your connected Google Calendar.",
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
