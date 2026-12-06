export const tripTimeZone = "America/Santo_Domingo";

const localClock = new Intl.DateTimeFormat("en-CA", {
  timeZone: tripTimeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hourCycle: "h23",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
});

export function tripClock(date: Date) {
  const parts = Object.fromEntries(localClock.formatToParts(date).map(({ type, value }) => [type, value]));
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}:${parts.second}`,
    marchDay: parts.year === "2027" && parts.month === "03" ? Number(parts.day) : null,
  };
}

export function isTripDay(day: number | null, nights: number | null): day is number {
  return day !== null && nights !== null && day >= 10 && day <= 10 + nights;
}
