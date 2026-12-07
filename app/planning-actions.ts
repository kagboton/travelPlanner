"use server";

import type { Message } from "../lib/messages";

import { revalidatePath } from "next/cache";
import { db, requirePerson } from "../lib/db";
import type { Activity, ActivityFields, Change, TripPlan } from "../lib/planning";

class FormError extends Error {
  constructor(readonly key: Message) {
    super(key);
  }
}

function ensure(condition: unknown, message: Message): asserts condition {
  if (!condition) throw new FormError(message);
}

function field(form: FormData, key: string, max: number) {
  const value = String(form.get(key) ?? "").trim();
  ensure(value.length <= max, "Un champ dépasse la longueur autorisée.");
  return value;
}

function amount(form: FormData, key: string) {
  const value = field(form, key, 9).replace(",", ".");
  if (!value) return null;
  ensure(/^\d{1,6}(\.\d{1,2})?$/.test(value), "Saisis un montant valide en dollars canadiens.");
  return Number(value).toFixed(2);
}

function activityFields(form: FormData): ActivityFields {
  const title = field(form, "title", 100);
  const website = field(form, "website", 2048);
  ensure(title, "Donne un titre à l’activité.");
  if (website) {
    const url = URL.parse(website);
    ensure(url && ["http:", "https:"].includes(url.protocol), "Saisis un lien HTTP ou HTTPS valide.");
  }
  return {
    title,
    website,
    place: field(form, "place", 160),
    description: field(form, "description", 1200),
    budget: amount(form, "budget"),
  };
}

export async function updatePlanning(_: string, form: FormData): Promise<Message | ""> {
  const me = await requirePerson();
  const action = form.get("operation");

  try {
    await db().begin(async (tx) => {
      // Serialize changes that depend on the trip phase or package.
      const [plan] = await tx<[TripPlan]>`select nights, voting_closed from voyage.trip_plan for update`;

      if (action === "package") {
        ensure(me.organizer, "Accès organisateur requis.");
        const nights = Number(form.get("nights"));
        ensure(nights === 5 || nights === 7, "Choisis un forfait.");
        await tx`update voyage.trip_plan set nights = ${nights}`;
        return;
      }
      if (action === "create") {
        ensure(me.confirmed, "Confirme ta présence pour proposer et voter.");
        const { title, description, place, budget, website } = activityFields(form);
        if (plan.voting_closed) {
          // Preserve closures from the former trip-wide setting before adding a new proposal.
          await tx`
            update voyage.activities set closes_at = statement_timestamp()
            where closes_at is null or closes_at > statement_timestamp()
          `;
          await tx`update voyage.trip_plan set voting_closed = false`;
        }
        await tx`
          insert into voyage.activities (author_id, title, description, place, budget, website)
          values (${me.id}, ${title}, ${description}, ${place}, ${budget}, ${website})
        `;
        return;
      }

      const id = String(form.get("id") ?? "");
      ensure(/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id), "Activité indisponible.");
      const [idea] = await tx<(Activity & { expired: boolean })[]>`
        select *, coalesce(closes_at <= clock_timestamp(), false) as expired
        from voyage.activities where id = ${id} for update
      `;
      ensure(idea, "Cette activité est indisponible.");
      const author = me.confirmed && idea.author_id === me.id;
      const closed = plan.voting_closed || idea.expired;
      const draft = !idea.closes_at && !closed;

      switch (action) {
        case "edit": {
          ensure(me.organizer || (author && !idea.retained), "Cette activité ne peut plus être modifiée.");
          ensure(Number(form.get("revision")) === idea.revision, "Cette fiche a changé. Rouvre-la avant de modifier.");
          const fields = activityFields(form);
          const changes: Change[] = [];
          for (const field of Object.keys(fields) as (keyof ActivityFields)[]) {
            if (fields[field] !== idea[field]) changes.push({ field, before: idea[field], after: fields[field] });
          }
          if (!changes.length) break;
          const { title, description, place, budget, website } = fields;
          const revision = idea.revision + 1;
          await tx`
            update voyage.activities set title = ${title}, description = ${description},
              place = ${place}, budget = ${budget}, website = ${website}, revision = ${revision}
            where id = ${id}
          `;
          await tx`
            insert into voyage.activity_changes values (${id}, ${revision}, ${tx.json(changes)})
          `;
          break;
        }
        case "delete":
          ensure(me.organizer || (author && draft), "Seul l’auteur peut supprimer une proposition avant le vote.");
          await tx`delete from voyage.activities where id = ${id}`;
          break;
        case "open":
          ensure(author && draft, "Ce vote ne peut plus être ouvert.");
          await tx`update voyage.activities set closes_at = clock_timestamp() + interval '48 hours' where id = ${id}`;
          break;
        case "close-vote":
          ensure(me.organizer, "Accès organisateur requis.");
          ensure(idea.closes_at && !closed, "Ce vote est déjà fermé ou n’a pas été ouvert.");
          await tx`update voyage.activities set closes_at = clock_timestamp() where id = ${id}`;
          break;
        case "extend":
          ensure(me.organizer && idea.closes_at && !plan.voting_closed && !idea.extended && !idea.retained,
            "Ce vote ne peut plus être prolongé.");
          await tx`
            update voyage.activities
            set closes_at = greatest(closes_at, clock_timestamp()) + interval '24 hours', extended = true
            where id = ${id}
          `;
          break;
        case "vote": {
          ensure(me.confirmed && idea.closes_at && !closed, "Ce vote est fermé ou ta présence reste à confirmer.");
          const vote = form.get("vote");
          ensure(vote === "add" || vote === "remove", "Vote invalide.");
          if (vote === "add") {
            await tx`insert into voyage.activity_votes values (${id}, ${me.id}) on conflict do nothing`;
          } else {
            await tx`delete from voyage.activity_votes where activity_id = ${id} and participant_id = ${me.id}`;
          }
          break;
        }
        case "seen": {
          const revision = Number(form.get("revision"));
          ensure(Number.isSafeInteger(revision) && revision > 0 && revision <= idea.revision, "Modification indisponible.");
          await tx`
            insert into voyage.activity_reads values (${id}, ${me.id}, ${revision})
            on conflict (activity_id, participant_id) do update
              set revision = greatest(activity_reads.revision, excluded.revision)
          `;
          break;
        }
        case "retain":
        case "reopen":
          ensure(me.organizer && closed, "L’organisateur peut sélectionner l’activité après la clôture du vote.");
          if (action === "retain") {
            ensure(Number(form.get("revision")) === idea.revision, "Cette fiche a changé. Consulte-la avant de la retenir.");
          }
          await tx`update voyage.activities set retained = ${action === "retain"} where id = ${id}`;
          break;
        case "schedule": {
          const day = Number(form.get("day"));
          const time = String(form.get("time") ?? "");
          ensure(me.organizer && idea.retained && plan.nights, "Seule une activité retenue peut être planifiée.");
          ensure(Number.isInteger(day) && day >= 10 && day <= 10 + plan.nights && /^([01]\d|2[0-3]):[0-5]\d$/.test(time),
            "Choisis un jour du séjour et une heure valide.");
          await tx`
            update voyage.activities set scheduled_day = ${day}, scheduled_time = ${time},
              meeting = ${field(form, "meeting", 160)}, price = ${amount(form, "price")},
              transport = ${field(form, "transport", 160)}, note = ${field(form, "note", 1200)}
            where id = ${id}
          `;
          break;
        }
        default:
          throw new FormError("Action invalide.");
      }
    });
  } catch (error) {
    if (error instanceof FormError) return error.key;
    console.error("Échec de la mise à jour du voyage", error instanceof Error ? error.name : "Erreur inconnue");
    return "La mise à jour a échoué. Réessaie dans un instant.";
  }
  revalidatePath("/");
  return "";
}
