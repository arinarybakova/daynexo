# Daynexo

Personal, mobile-first life organiser. Phase 1 starts with a local web app that can run on an iPhone before any App Store work. The app was previously called My Life.

## Current state

This repository currently has:

- Today, Planner, Progress, Areas, Settings
- Green, beige, and purple tokens
- Local task adding, completion, undo, and refresh persistence
- Task editing for title, area, repeat, and optional tags
- Pause and archive, with resume and restore in Settings
- Completed Today tasks move to the bottom of the list
- Planner month, week, and agenda views with planned and completed markers, day details, and area, tag, status, date-range, search, and newest/oldest sorting
- Mistaken completions can be removed or marked done on past days; the recorded time stays the real correction time
- Areas open the Planner filtered to that area, with active task counts from this device
- Progress shows today’s completion count, this week’s completions, and area totals from recorded activity
- Backup export from Settings
- Empty states with no sample statistics
- Visual makeover toward the personal dashboard mockup: centred Daynexo header, Today area tiles, weekly ring, task cards, Planner calendar with category chips and selected-day summary, Progress bars from saved completions, and Me with Goals, Achievements, and Profile. Counts come from saved records only. Calories stay unconnected until an activity source exists.
- Illustrated boy and girl avatars on Today, Planner, Me, and the header. The chosen avatar stays on this device. Photo upload is still later.
- Habits with yes/no or numeric daily check-ins, optional links to goals
- Goals with recorded progress, pause, and archive
- Automatic badges that unlock once from saved activity. Missed days do not remove a badge that was already earned.
- Pet profiles, care items with last done and next due, and family dates. Medical intervals stay blank until you set them.
- Progress ranges for this week, this month, and the last 30 days, with an activity heatmap from saved records.
- Google Calendar connect and disconnect on Me. Tokens stay in httpOnly cookies. Until OAuth is configured and connected, no calendar events are shown.

Restore of a backup file is later. Monthly tasks due on the 29th to 31st use the last day of shorter months. A missed repeat shows once as overdue. Editing a repeat keeps earlier planned days on the old rule.

On the iPhone, stay on the same Wi-Fi as this Mac and open the Mac’s local address on port 3001, for example `http://192.168.0.199:3001`. Safari can add Daynexo to the Home Screen.

## Later connections

Google Calendar can be connected after a Google OAuth client is added on the server. See `.env.example`. Until that client exists, or until you connect, Daynexo shows no calendar events.

Still planned later:

- Activity data such as steps and calories from a fitness app
- MCP connections, so Daynexo can retrieve that outside data when those integrations exist

Today, Planner, and Progress use records saved on this device, plus Google Calendar events only after a real connection. No calendar events, step counts, or calorie numbers are invented.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is already in use, run `npm run dev -- --port 3001`.

To try Google Calendar, copy `.env.example` to `.env.local`, add the OAuth client values, and register the same redirect URI in Google Cloud. Then restart the dev server.
