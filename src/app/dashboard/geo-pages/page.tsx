import { redirect } from "next/navigation";

/* Old address: comparison pages now live in Content */
export default function GeoPagesPage() {
  redirect("/dashboard/content");
}
