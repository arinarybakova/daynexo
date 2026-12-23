"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type CalendarStatus = {
  configured: boolean;
  connected: boolean;
  redirectUri: string;
};

export function CalendarConnect() {
  const searchParams = useSearchParams();
  const calendarFlag = searchParams.get("calendar");
  const [status, setStatus] = useState<CalendarStatus | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/calendar/status")
      .then((response) => response.json())
      .then((data: CalendarStatus) => {
        if (!cancelled) {
          setStatus({
            configured: Boolean(data.configured),
            connected: Boolean(data.connected),
            redirectUri: typeof data.redirectUri === "string" ? data.redirectUri : "",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus({ configured: false, connected: false, redirectUri: "" });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function disconnect() {
    setBusy(true);
    await fetch("/api/calendar/disconnect", { method: "POST" });
    const response = await fetch("/api/calendar/status");
    const data = (await response.json()) as CalendarStatus;
    setStatus({
      configured: Boolean(data.configured),
      connected: Boolean(data.connected),
      redirectUri: typeof data.redirectUri === "string" ? data.redirectUri : "",
    });
    setBusy(false);
  }

  return (
    <section className="surface-card rounded-3xl p-5">
      <h2 className="font-serif text-xl">Google Calendar</h2>
      <p className="mt-2 text-sm leading-6 text-muted">
        Connect to read events from your primary Google Calendar. Tokens stay in httpOnly cookies on
        this server, not in localStorage. Daynexo does not invent events when Calendar is missing or
        disconnected.
      </p>
      {calendarFlag === "connected" ? (
        <p className="mt-3 text-sm text-green-700">Google Calendar is connected.</p>
      ) : null}
      {calendarFlag === "failed" ? (
        <p className="mt-3 text-sm text-muted">Google Calendar could not be connected.</p>
      ) : null}
      {calendarFlag === "unconfigured" || status?.configured === false ? (
        <p className="mt-3 text-sm text-muted">
          Add GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET on the server, then restart Daynexo. The
          redirect URI must match the Google OAuth client.
        </p>
      ) : null}
      {status?.connected ? (
        <>
          <p className="mt-3 text-sm text-ink">Connected. Events appear on Today from your calendar.</p>
          <button
            type="button"
            onClick={() => void disconnect()}
            disabled={busy}
            className="mt-4 rounded-full bg-beige-100 px-4 py-2.5 text-sm font-semibold text-ink disabled:opacity-50"
          >
            Disconnect
          </button>
        </>
      ) : status?.configured ? (
        <a
          href="/api/calendar/connect"
          className="mt-4 inline-flex rounded-full bg-green-700 px-4 py-2.5 text-sm font-semibold text-white"
        >
          Connect Google Calendar
        </a>
      ) : (
        <p className="mt-3 text-sm text-muted">Not configured on this server.</p>
      )}
      {status?.redirectUri ? (
        <p className="mt-3 text-xs text-muted">Redirect URI: {status.redirectUri}</p>
      ) : null}
    </section>
  );
}
