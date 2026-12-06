import { redirect } from "next/navigation";
import { current } from "../../../lib/db";
import ConnectionForm from "./ConnectionForm";

export default async function ConnectionPage() {
  if ((await current())?.organizer) redirect("/?vue=participants#participants");
  return <ConnectionForm />;
}
