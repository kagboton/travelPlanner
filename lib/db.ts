import postgres from "postgres";
import { randomBytes, createHash } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

let pool: ReturnType<typeof postgres> | undefined;
export function db() {
  if (!process.env.DATABASE_URL) throw new Error("Configurer DATABASE_URL.");
  return (pool ??= postgres(process.env.DATABASE_URL, {
    max: 2,
    prepare: false,
  }));
}
export const token = () => randomBytes(32).toString("hex");
export const digest = (value: string) =>
  createHash("sha256").update(value).digest("hex");
export const ttl = 60 * 60 * 24 * 90;
export type Person = {
  id: string;
  name: string;
  organizer: boolean;
  confirmed: boolean;
  country: string | null;
};
export async function current() {
  const raw = (await cookies()).get("voyage_session")?.value;
  if (!raw) return null;
  const [person] = await db()<
    Person[]
  >`select p.id,p.name,p.organizer,p.confirmed,p.country from voyage.participants p join voyage.sessions s on s.participant_id=p.id where s.digest=${digest(raw)} and s.expires_at>now()`;
  return person ?? null;
}
export async function requirePerson() {
  return (await current()) ?? redirect("/");
}
export function cookieOptions() {
  return {
    httpOnly: true,
    secure: new URL(process.env.APP_URL!).protocol === "https:",
    sameSite: "lax" as const,
    path: "/",
    maxAge: ttl,
  };
}
