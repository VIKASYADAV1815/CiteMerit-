import { redirect } from "next/navigation";

/* Accounts are not open yet. To bring auth back, render <AuthShell /> here again. */
export default function SignupPage() {
  redirect("/waitlist");
}
