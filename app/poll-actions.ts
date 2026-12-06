"use server";

import { revalidatePath } from "next/cache";
import { db, requirePerson } from "../lib/db";
import type { Message } from "../lib/messages";
import { pollChoices } from "../lib/trip-polls";

export async function updatePoll(_: Message | "", form: FormData): Promise<Message | ""> {
  const me = await requirePerson();
  const poll = form.get("poll");
  const choice = form.get("choice");
  const close = form.get("operation") === "close";

  if (poll !== "package" && poll !== "sosua") return "Sondage indisponible.";
  if (close && !me.organizer) return "Accès organisateur requis.";
  const options: readonly string[] = pollChoices[poll];
  if (!close && (typeof choice !== "string" || !options.includes(choice))) return "Choisis une option du sondage.";

  try {
    const error = await db().begin(async (tx): Promise<Message | ""> => {
      if (!close) {
        const [participant] = await tx<{ confirmed: boolean }[]>`
          select confirmed from voyage.participants where id = ${me.id} for update
        `;
        if (!participant?.confirmed) return "Confirme ta présence pour répondre au sondage.";
      }

      const [row] = await tx<{ closed: boolean }[]>`
        select closed from voyage.trip_polls where id = ${poll} for update
      `;
      if (!row) return "Sondage indisponible.";
      if (close) {
        await tx`update voyage.trip_polls set closed = true where id = ${poll}`;
        return "";
      }
      if (row.closed) return "Ce sondage est clôturé.";

      await tx`
        insert into voyage.trip_poll_votes (poll_id, participant_id, choice)
        values (${poll}, ${me.id}, ${String(choice)})
        on conflict (poll_id, participant_id) do update set choice = excluded.choice
      `;
      return "";
    });
    if (error) return error;
  } catch (error) {
    console.error("Échec de la mise à jour du sondage", error instanceof Error ? error.name : "Erreur inconnue");
    return "La mise à jour a échoué. Réessaie dans un instant.";
  }

  revalidatePath("/");
  return "";
}
