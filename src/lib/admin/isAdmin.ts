/* Who may open /admin. A plain allowlist of emails, read fresh each time (not cached at module
   load) so tests — and a changed env var without a restart — see the current value. Empty by
   default, so the page refuses everyone until it is set. */
export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const allowed = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.toLowerCase());
}
