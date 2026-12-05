"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db, token, digest, requirePerson, cookieOptions } from "../lib/db";
import { countries } from "../lib/countries";

function nameOf(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  if (!name || name.length > 60) throw new Error("Prénom invalide.");
  return name;
}
export async function activate(form: FormData) {
  const raw = String(form.get("invitation") ?? "");
  if (!/^[a-f0-9]{64}$/.test(raw)) redirect("/invitation?expire=1");
  const session = token();
  const rows =
    await db()`with claimed as (update voyage.participants set invite_hash=null where invite_hash=${digest(raw)} and not organizer returning id)
    insert into voyage.sessions select ${digest(session)},id,now()+interval '90 days' from claimed returning participant_id`;
  if (!rows.length) redirect("/invitation?expire=1");
  (await cookies()).set("voyage_session", session, cookieOptions());
  redirect("/");
}
export async function profile(form: FormData) {
  const me = await requirePerson();
  const name = nameOf(form),
    country = String(form.get("country"));
  if (!countries.includes(country)) throw new Error("Choisis un pays.");
  await db()`update voyage.participants set name=${name},country=${country},confirmed=true where id=${me.id}`;
  redirect("/?vue=participants");
}
export async function withdraw() {
  const me = await requirePerson();
  await db()`update voyage.participants set confirmed=false where id=${me.id}`;
  revalidatePath("/");
}
export async function manage(_: string, form: FormData): Promise<string> {
  const me = await requirePerson();
  if (!me.organizer) throw new Error("Accès organisateur requis.");
  const action = form.get("action"),
    id = String(form.get("id") || ""),
    raw = token();
  await db().begin(async (tx) => {
    if (action !== "add") {
      const [target] =
        await tx`select id from voyage.participants where id=${id} and not organizer for update`;
      if (!target) throw new Error("Invitation indisponible.");
      if (action === "renew") {
        await tx`delete from voyage.sessions where participant_id=${id}`;
        await tx`update voyage.participants set invite_hash=${digest(raw)} where id=${id}`;
        return;
      }
      if (action !== "remove" && action !== "replace")
        throw new Error("Action invalide.");
      await tx`delete from voyage.participants where id=${id}`;
    }
    if (action !== "remove")
      await tx`insert into voyage.participants(name,invite_hash) values(${nameOf(form)},${digest(raw)})`;
  });
  revalidatePath("/");
  return action === "remove"
    ? "Invitation supprimée."
    : new URL("/invitation#" + raw, process.env.APP_URL).href;
}
