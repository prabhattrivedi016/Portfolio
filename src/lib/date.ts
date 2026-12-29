const TIME_ZONE = "Asia/Kolkata";

/** Current hour (0-23) and formatted date in India. */
export function getIndiaNow() {
  const now = new Date();
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: TIME_ZONE,
    }).format(now),
  );
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { ...options, timeZone: TIME_ZONE }).format(
      now,
    );
  const date = `${part({ weekday: "long" })}, ${part({ day: "numeric" })} ${part({ month: "short" })} ${part({ year: "numeric" })}`;
  return { hour, date };
}

/** Date in India, for example 28 Dec 2026. */
export function formatIndiaDate(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(date);
}

/** Date and time in India, for example 28 Dec 2026, 3:15 pm. */
export function formatIndiaDateTime(date: Date) {
  const time = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: TIME_ZONE,
  }).format(date);
  return `${formatIndiaDate(date)}, ${time}`;
}

/** Changes "2024-06" to "Jun 2024". */
export function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month));
}

/** Whole minutes from now until the given time (in seconds since 1970). */
export function minutesUntil(epochSeconds: number) {
  return Math.max(0, Math.floor((epochSeconds * 1000 - Date.now()) / 60_000));
}
