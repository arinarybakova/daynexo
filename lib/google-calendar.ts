import { cookies } from "next/headers";

export const GOOGLE_ACCESS_COOKIE = "dx_gcal_at";
export const GOOGLE_REFRESH_COOKIE = "dx_gcal_rt";
export const GOOGLE_EXPIRY_COOKIE = "dx_gcal_exp";
export const GOOGLE_STATE_COOKIE = "dx_gcal_state";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
};

export type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
};

export function googleCalendarConfig() {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() || "http://localhost:3001/api/calendar/callback";

  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret),
  };
}

export async function readCalendarSession() {
  const cookieStore = await cookies();
  return {
    accessToken: cookieStore.get(GOOGLE_ACCESS_COOKIE)?.value ?? "",
    refreshToken: cookieStore.get(GOOGLE_REFRESH_COOKIE)?.value ?? "",
    expiresAt: Number(cookieStore.get(GOOGLE_EXPIRY_COOKIE)?.value ?? "0"),
    state: cookieStore.get(GOOGLE_STATE_COOKIE)?.value ?? "",
  };
}

export async function saveCalendarSession(tokens: {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}) {
  const cookieStore = await cookies();
  const expiresAt = Date.now() + Math.max(60, tokens.expiresIn ?? 3600) * 1000;

  cookieStore.set(GOOGLE_ACCESS_COOKIE, tokens.accessToken, {
    ...COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 30,
  });
  cookieStore.set(GOOGLE_EXPIRY_COOKIE, String(expiresAt), {
    ...COOKIE_OPTIONS,
    maxAge: 60 * 60 * 24 * 30,
  });

  if (tokens.refreshToken) {
    cookieStore.set(GOOGLE_REFRESH_COOKIE, tokens.refreshToken, {
      ...COOKIE_OPTIONS,
      maxAge: 60 * 60 * 24 * 180,
    });
  }
}

export async function clearCalendarSession() {
  const cookieStore = await cookies();
  cookieStore.delete(GOOGLE_ACCESS_COOKIE);
  cookieStore.delete(GOOGLE_REFRESH_COOKIE);
  cookieStore.delete(GOOGLE_EXPIRY_COOKIE);
  cookieStore.delete(GOOGLE_STATE_COOKIE);
}

export async function saveOAuthState(state: string) {
  const cookieStore = await cookies();
  cookieStore.set(GOOGLE_STATE_COOKIE, state, {
    ...COOKIE_OPTIONS,
    maxAge: 60 * 10,
  });
}

export function googleAuthorizeUrl(state: string) {
  const config = googleCalendarConfig();
  const params = new URLSearchParams({
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    response_type: "code",
    scope: "https://www.googleapis.com/auth/calendar.readonly",
    access_type: "offline",
    prompt: "consent",
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

async function exchangeToken(body: URLSearchParams) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    throw new Error("Google token exchange failed");
  }

  return (await response.json()) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
  };
}

export async function exchangeAuthorizationCode(code: string) {
  const config = googleCalendarConfig();
  return exchangeToken(
    new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: "authorization_code",
    }),
  );
}

export async function refreshAccessToken(refreshToken: string) {
  const config = googleCalendarConfig();
  return exchangeToken(
    new URLSearchParams({
      refresh_token: refreshToken,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      grant_type: "refresh_token",
    }),
  );
}

export async function getValidAccessToken() {
  const session = await readCalendarSession();
  if (session.accessToken && session.expiresAt > Date.now() + 30_000) {
    return session.accessToken;
  }

  if (!session.refreshToken) {
    return "";
  }

  const refreshed = await refreshAccessToken(session.refreshToken);
  if (!refreshed.access_token) {
    return "";
  }

  await saveCalendarSession({
    accessToken: refreshed.access_token,
    refreshToken: refreshed.refresh_token,
    expiresIn: refreshed.expires_in,
  });

  return refreshed.access_token;
}

function localDayBounds(from: string, to: string) {
  const timeMin = new Date(`${from}T00:00:00`);
  const timeMax = new Date(`${to}T00:00:00`);
  timeMax.setDate(timeMax.getDate() + 1);
  return { timeMin, timeMax };
}

export async function fetchPrimaryCalendarEvents(
  accessToken: string,
  range?: { from: string; to: string },
): Promise<CalendarEvent[]> {
  const fallbackStart = new Date();
  fallbackStart.setHours(0, 0, 0, 0);
  const fallbackEnd = new Date(fallbackStart);
  fallbackEnd.setDate(fallbackEnd.getDate() + 7);
  const bounds = range ? localDayBounds(range.from, range.to) : { timeMin: fallbackStart, timeMax: fallbackEnd };

  const params = new URLSearchParams({
    timeMin: bounds.timeMin.toISOString(),
    timeMax: bounds.timeMax.toISOString(),
    singleEvents: "true",
    orderBy: "startTime",
    maxResults: "50",
  });

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error("Google Calendar events could not be loaded");
  }

  const payload = (await response.json()) as {
    items?: {
      id?: string;
      summary?: string;
      start?: { date?: string; dateTime?: string };
      end?: { date?: string; dateTime?: string };
    }[];
  };

  return (payload.items ?? [])
    .filter((item) => item.id)
    .map((item) => ({
      id: item.id as string,
      title: item.summary?.trim() || "Untitled event",
      start: item.start?.dateTime ?? item.start?.date ?? "",
      end: item.end?.dateTime ?? item.end?.date ?? "",
      allDay: Boolean(item.start?.date && !item.start?.dateTime),
    }));
}
