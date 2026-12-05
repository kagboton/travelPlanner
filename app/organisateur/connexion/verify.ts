"use server";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "../../../lib/auth";
import { db, token, digest, cookieOptions } from "../../../lib/db";
export async function login(form: FormData) {
  const { data, error } = await auth().verifyOtp({
    token_hash: String(form.get("hash")),
    type: "email",
  });
  if (
    error ||
    !data.user ||
    data.user.id !== process.env.ORGANIZER_USER_ID ||
    data.user.email?.toLowerCase() !==
      process.env.ORGANIZER_EMAIL?.toLowerCase()
  )
    redirect("/organisateur?erreur=1");
  const session = token();
  await db()`with owner as (insert into voyage.participants(name,organizer) values('Organisateur',true) on conflict(organizer) where organizer do update set organizer=true returning id)
 insert into voyage.sessions select ${digest(session)},id,now()+interval '90 days' from owner`;
  (await cookies()).set("voyage_session", session, cookieOptions());
  redirect("/?vue=participants");
}
