import { clearCalendarSession } from "@/lib/google-calendar";

export async function POST() {
  await clearCalendarSession();
  return Response.json({ connected: false });
}
