import { redirect } from "next/navigation";

/* The waitlist is a popup. This keeps shared /waitlist links working. */
export default function WaitlistPage() {
  redirect("/?waitlist=1");
}
