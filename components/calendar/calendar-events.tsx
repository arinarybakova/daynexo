"use client";

import { useEffect, useState } from "react";

type CalendarEvent = {
  id: string;
  title: string;
  start: string;
  end: string;
  allDay: boolean;
};

type CalendarPayload = {
  configured: boolean;
  connected: boolean;
  events: CalendarEvent[];
  message: string;
};

function formatEventStart(event: CalendarEvent) {
  if (event.allDay) {
    return event.start;
  }

  const date = new Date(event.start);
  if (Number.isNaN(date.getTime())) {
    return event.start;
  }

  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function CalendarEvents({
  compact = false,
  day,
}: {
  compact?: boolean;
  day?: string;
}) {
  const [payload, setPayload] = useState<CalendarPayload | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query = day ? `?from=${day}&to=${day}` : "";

    fetch(`/api/calendar/events${query}`)
      .then((response) => response.json())
      .then((data: CalendarPayload) => {
        if (!cancelled) {
          setPayload({
            configured: Boolean(data.configured),
            connected: Boolean(data.connected),
            events: Array.isArray(data.events) ? data.events : [],
            message: typeof data.message === "string" ? data.message : "",
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPayload({
            configured: false,
            connected: false,
            events: [],
            message: "Google Calendar could not be checked. No events are shown.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [day]);

  if (!payload) {
    return (
      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Google Calendar</h2>
        <p className="mt-2 text-sm text-muted">Checking the calendar connection…</p>
      </section>
    );
  }

  if (!payload.connected) {
    return compact ? null : (
      <section className="surface-card mt-4 rounded-[1.6rem] p-4">
        <h2 className="font-serif text-xl">Google Calendar</h2>
        <p className="mt-2 text-sm text-muted">{payload.message}</p>
      </section>
    );
  }

  return (
    <section className="surface-card mt-4 rounded-[1.6rem] p-4">
      <h2 className="font-serif text-xl">Google Calendar</h2>
      <p className="mt-1 text-sm text-muted">{payload.message}</p>
      {payload.events.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {payload.events.map((event) => (
            <li key={event.id}>
              <p className="font-semibold">{event.title}</p>
              <p className="text-xs text-muted">{formatEventStart(event)}</p>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
