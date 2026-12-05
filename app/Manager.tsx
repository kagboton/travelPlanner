"use client";
import { useActionState } from "react";
import { manage } from "./actions";
import type { Person } from "../lib/db";
export default function Manager({ people }: { people: Person[] }) {
  const [result, action, pending] = useActionState(manage, "");
  return (
    <section>
      <details>
        <summary>Ajouter un ami</summary>
        <form action={action}>
          <label>
            Prénom ou surnom
            <input required name="name" maxLength={60} />
          </label>
          <button name="action" value="add" disabled={pending}>
            Créer le lien
          </button>
        </form>
      </details>
      {people
        .filter((p) => !p.organizer)
        .map((p) => (
          <details key={p.id}>
            <summary>
              {p.name} · {p.confirmed ? "Confirmé" : "En attente"}
            </summary>
            <form action={action}>
              <input type="hidden" name="id" value={p.id} />
              <button name="action" value="renew" disabled={pending}>
                Renouveler le lien
              </button>
            </form>
            <form action={action}>
              <input type="hidden" name="id" value={p.id} />
              <label>
                Prénom du remplaçant
                <input required name="name" maxLength={60} />
              </label>
              <button name="action" value="replace" disabled={pending}>
                Remplacer cet ami
              </button>
            </form>
            <form
              action={action}
              onSubmit={(e) => {
                if (!confirm("Supprimer " + p.name + " du groupe ?"))
                  e.preventDefault();
              }}
            >
              <input type="hidden" name="id" value={p.id} />
              <button name="action" value="remove" disabled={pending}>
                Supprimer cet ami
              </button>
            </form>
          </details>
        ))}
      {result.startsWith("http") ? (
        <label>
          Lien individuel à copier
          <input readOnly value={result} onFocus={(e) => e.target.select()} />
        </label>
      ) : (
        <p role="status">{result}</p>
      )}
    </section>
  );
}
