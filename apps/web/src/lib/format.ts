// All dates show in German time (BTU), the same on server and phone.
const TZ = "Europe/Berlin";

const dayFmt = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: TZ,
});
const timeFmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: TZ,
});
const monthFmt = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: TZ });
const dayNumFmt = new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: TZ });

export const formatDay = (iso: string) => dayFmt.format(new Date(iso));
export const formatTime = (iso: string) => timeFmt.format(new Date(iso));
export const formatWhen = (iso: string) => `${formatDay(iso)} · ${formatTime(iso)}`;
export const formatMonth = (iso: string) => monthFmt.format(new Date(iso)).toUpperCase();
export const formatDayNum = (iso: string) => dayNumFmt.format(new Date(iso));

export const spotsLeft = (e: { capacity: number; registered: number }) =>
  Math.max(0, e.capacity - e.registered);
