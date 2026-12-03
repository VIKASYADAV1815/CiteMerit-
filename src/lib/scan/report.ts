import type { Analysis, ScanConfig } from "./types";

const cell = (value: unknown) => String(value).replace(/\|/g, "\\|").replace(/\r?\n/g, " ");

/* A plain Markdown report for a manual audit. Every number comes from the analysis, nothing is estimated. */
export function toMarkdown(config: ScanConfig, result: Analysis, date: string, costNote = ""): string {
  const lines = [
    `# AI visibility audit: ${config.domain}`,
    "",
    `Date: ${date}. ${result.total} answers. Answers change between runs, so treat this as a starting picture.`,
    "",
    `**${config.brand} was named in ${result.named} of ${result.total} answers.**`,
    "",
    "## By engine",
    "",
    "| Engine | Named |",
    "|---|---|",
    ...Object.entries(result.engines).map(([engine, v]) => `| ${cell(engine)} | ${v.named} of ${v.total} |`),
    "",
    "## Who else was named (only names listed in the config are counted)",
    "",
    "| Name | Answers |",
    "|---|---|",
    ...result.rivals.map(([name, count]) => `| ${cell(name)} | ${count} |`),
    "",
    "## Pages the answers cited",
    "",
    ...(result.sources.length
      ? ["| Times | Page | Yours |", "|---|---|---|", ...result.sources.slice(0, 30).map((s) => `| ${s.count} | ${cell(s.url)} | ${s.own ? "yes" : "no"} |`)]
      : ["No source links were recorded."]),
    "",
    "## Every answer",
    "",
    "| Engine | Question | Named | Others named | Sources |",
    "|---|---|---|---|---|",
    ...result.rows.map(
      (r) => `| ${cell(r.engine)} | ${cell(r.question)} | ${r.named ? "yes" : "no"} | ${cell(r.rivals.join(", "))} | ${r.sourceCount} |`
    ),
    "",
  ];
  if (costNote) lines.push("## Cost", "", costNote, "");
  return lines.join("\n");
}
