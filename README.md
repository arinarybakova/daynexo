# My Life

Personal, mobile-first life organiser. Phase 1 starts with a local web app that can run on an iPhone before any App Store work.

## Current state

This repository currently has:

- Today, Planner, Progress, Areas, Settings
- Green, beige, and purple tokens
- Local task adding, completion, undo, and refresh persistence
- Completed Today tasks move to the bottom of the list
- Planner month calendar with planned and completed markers, day details, and area filters
- Backup export from Settings
- Empty states with no sample statistics

The remaining Phase 1 check is using the app on an iPhone. Restore is later.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is already in use, run `npm run dev -- --port 3001`.
