/* Typed confirmation before a permanent delete: the visitor must type their own website's
   domain back (or, before they have added one, a fixed phrase), so a stray click cannot remove
   a workspace. */
export const NO_BRAND_PHRASE = "delete my account";

export function matchesConfirmation(typed: unknown, domain: string | null | undefined): boolean {
  if (typeof typed !== "string") return false;
  const given = typed.trim().toLowerCase();
  const expected = domain?.trim().toLowerCase();
  return expected ? given === expected : given === NO_BRAND_PHRASE;
}
