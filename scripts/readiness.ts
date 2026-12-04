/* npm run readiness -- <domain>   Runs the AI-readiness check against a live site and prints it. */
import { checkReadiness } from "../src/lib/readiness/check";

async function main() {
  const domain = process.argv[2];
  if (!domain) throw new Error("usage: npm run readiness -- <domain>");
  const result = await checkReadiness(domain);
  console.log(`${result.domain}  score ${result.score ?? "n/a"}`);
  for (const i of result.items) console.log(`  [${i.status.padEnd(7)}] ${i.label}: ${i.detail}${i.fix ? `\n            fix: ${i.fix}` : ""}`);
}
main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
