import { cache } from "react";
import { cookies, headers } from "next/headers";
import { browserLocale, isLocale } from "./locale";

export const localeCookie = "voyage_language";

export const getLocale = cache(async () => {
  const saved = (await cookies()).get(localeCookie)?.value;
  return isLocale(saved) ? saved : browserLocale((await headers()).get("accept-language"));
});
