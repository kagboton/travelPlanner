"use client";

import { useLanguage } from "./Language";
import type { Message } from "../lib/messages";
import { startTransition, useActionState, useRef, type FormEvent, type ReactNode } from "react";
import { updatePlanning } from "./planning-actions";

export default function PlanningForm({
  operation,
  id,
  revision,
  children,
}: {
  operation: string;
  id?: string;
  revision?: number;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  const formRef = useRef<HTMLFormElement>(null);
  const [error, action, pending] = useActionState(async (previous: Message | "", data: FormData) => {
    const result = await updatePlanning(previous, data);
    if (!result && operation === "create") formRef.current?.reset();
    return result;
  }, "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    startTransition(() => action(data));
  }

  return (
    <form ref={formRef} onSubmit={submit}>
      <input type="hidden" name="operation" value={operation} />
      {id && <input type="hidden" name="id" value={id} />}
      {revision !== undefined && <input type="hidden" name="revision" value={revision} />}
      <fieldset disabled={pending}>{children}</fieldset>
      {error && <p role="alert" className="planning-error">{t(error)}</p>}
    </form>
  );
}
