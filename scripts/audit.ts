/*
 * Manual audit from the command line, until the dashboard runs scans itself.
 *   npm run audit -- run    <config.json> <answers.json>   ask OpenAI (needs OPENAI_API_KEY and OPENAI_MODEL in .env.local)
 *   npm run audit -- report <config.json> <answers.json> <report.md>
 * answers.json can also hold answers collected by hand: [{ engine, question, answer, sources: [url] }]
 * Keep client configs and answers in drafts/ (not committed).
 */
import fs from "node:fs";
import path from "node:path";
import { analyse } from "../src/lib/scan/analyse";
import { askOpenAI } from "../src/lib/scan/providers/openai";
import { toMarkdown } from "../src/lib/scan/report";
import type { Answer, ScanConfig } from "../src/lib/scan/types";

function loadEnv() {
  if (!fs.existsSync(".env.local")) return;
  for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
  }
}

const read = <T>(file: string): T => JSON.parse(fs.readFileSync(file, "utf8")) as T;
const write = (file: string, text: string) => {
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  fs.writeFileSync(file, text);
};

async function main([command, configFile, answersFile, reportFile]: string[]) {
  if (!["run", "report"].includes(command) || !configFile || !answersFile) {
    console.log("usage: npm run audit -- run <config.json> <answers.json> | report <config.json> <answers.json> <report.md>");
    process.exit(1);
  }
  const config = read<ScanConfig>(configFile);

  if (command === "run") {
    loadEnv();
    const { OPENAI_API_KEY: key, OPENAI_MODEL: model } = process.env;
    if (!key || !model) {
      console.log("Add OPENAI_API_KEY and OPENAI_MODEL to .env.local first.");
      process.exit(1);
    }
    const answers: Answer[] = fs.existsSync(answersFile) ? read<Answer[]>(answersFile) : [];
    for (const question of config.questions) {
      /* Cached: an answer already saved is never paid for twice */
      if (answers.some((a) => a.question === question && a.engine.startsWith("OpenAI API"))) continue;
      answers.push(await askOpenAI(question, { key, model }));
      write(answersFile, JSON.stringify(answers, null, 2));
      console.log("done:", question);
    }
    return;
  }

  if (!reportFile) {
    console.log("Give a report file name, for example drafts/report.md");
    process.exit(1);
  }
  const answers = read<Answer[]>(answersFile);
  const used = answers.filter((a) => a.usage);
  const sum = (key: "inputTokens" | "outputTokens" | "searchCalls") =>
    used.reduce((total, a) => total + (a.usage?.[key] ?? 0), 0);
  const costNote = used.length
    ? `${used.length} API answers used ${sum("searchCalls")} web searches, ${sum("inputTokens")} input tokens and ${sum("outputTokens")} output tokens. Check the OpenAI usage page for the real bill.`
    : "";
  write(reportFile, toMarkdown(config, analyse(config, answers), new Date().toISOString().slice(0, 10), costNote));
  console.log("report written:", reportFile);
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
