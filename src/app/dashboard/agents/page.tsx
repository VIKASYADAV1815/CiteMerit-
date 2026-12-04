import { redirect } from "next/navigation";

/* Old address: the agents page became the Action Plan */
export default function AgentsPage() {
  redirect("/dashboard/actions");
}
