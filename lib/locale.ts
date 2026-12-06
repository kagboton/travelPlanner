export type Locale = "fr-CA" | "en-CA";

export function isLocale(value: unknown): value is Locale {
  return value === "fr-CA" || value === "en-CA";
}

export function browserLocale(header: string | null): Locale {
  const preferences = (header ?? "").toLowerCase().split(",").map((entry) => {
    const [tag, ...parameters] = entry.trim().split(";");
    const quality = parameters.find((parameter) => parameter.trim().startsWith("q="));
    return { language: tag.trim().split("-")[0], weight: quality ? Number(quality.trim().slice(2)) : 1 };
  });
  const preferred = preferences
    .filter(({ language, weight }) => (language === "fr" || language === "en") && weight > 0 && weight <= 1)
    .sort((first, second) => second.weight - first.weight)[0];
  return preferred?.language === "en" ? "en-CA" : "fr-CA";
}

export function currency(locale: Locale, amount: number, decimals = false) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "CAD",
    minimumFractionDigits: decimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatTime(locale: Locale, time: string) {
  const [hour, minute] = time.split(":").map(Number);
  return new Intl.DateTimeFormat(locale, {
    hour: locale === "fr-CA" ? "2-digit" : "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(2027, 2, 10, hour, minute)));
}
