/*
 * Reads a founder's public site for onboarding: the home page and, if there is one, the pricing page.
 * Safety first: only public hostnames, every hop's address checked (no private or local networks),
 * robots.txt respected, short timeouts and a size cap. Nothing here runs scripts.
 */
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const USER_AGENT = "CiteMeritBot/1.0 (+https://www.citemerit.com)";
const MAX_BYTES = 600_000;
const TIMEOUT_MS = 8_000;
const MAX_REDIRECTS = 3;

export type Resolve = (host: string) => Promise<string[]>;

const defaultResolve: Resolve = async (host) => (await lookup(host, { all: true })).map((a) => a.address);

export function cleanDomain(input: string): string | null {
  let value = input.trim().toLowerCase();
  if (!value) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(value)) value = `https://${value}`;
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "").replace(/\.$/, "");
    if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host)) return null;
    if (/(^|\.)(localhost|local|internal|lan|home|corp)$/.test(host)) return null;
    return host;
  } catch {
    return null;
  }
}

export function isPrivateAddress(address: string): boolean {
  if (isIP(address) === 4) {
    const [a, b] = address.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  const v6 = address.toLowerCase();
  if (v6.startsWith("::ffff:")) return isPrivateAddress(v6.slice(7));
  return v6 === "::" || v6 === "::1" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80");
}

async function assertPublic(host: string, resolve: Resolve) {
  if (isIP(host) || !cleanDomain(host)) throw new Error(`Blocked host: ${host}`);
  const addresses = await resolve(host);
  if (addresses.length === 0 || addresses.some(isPrivateAddress)) throw new Error(`Blocked address for ${host}`);
}

export interface FetchDeps {
  send?: typeof fetch;
  resolve?: Resolve;
}

/* GET with manual redirects so every hop is checked. Returns null for 404/410. */
export async function safeGet(url: string, { send = fetch, resolve = defaultResolve }: FetchDeps = {}): Promise<{ url: string; status: number; type: string; body: string; headers: Headers } | null> {
  let current = new URL(url);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    if (current.protocol !== "https:" && current.protocol !== "http:") throw new Error("Only web pages can be read.");
    await assertPublic(current.hostname, resolve);
    const response = await send(current, {
      redirect: "manual",
      headers: { "User-Agent": USER_AGENT, Accept: "text/html,text/plain;q=0.9,*/*;q=0.5" },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) throw new Error("Redirect without a location.");
      current = new URL(location, current);
      continue;
    }
    if (response.status === 404 || response.status === 410) return null;
    if (!response.ok) throw new Error(`${current.hostname} answered ${response.status}.`);
    const type = response.headers.get("content-type") ?? "";
    const body = await readCapped(response);
    return { url: current.toString(), status: response.status, type, body, headers: response.headers };
  }
  throw new Error("Too many redirects.");
}

async function readCapped(response: Response): Promise<string> {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (total < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done || !value) break;
    chunks.push(value);
    total += value.length;
  }
  await reader.cancel().catch(() => {});
  const all = new Uint8Array(Math.min(total, MAX_BYTES));
  let offset = 0;
  for (const chunk of chunks) {
    const part = chunk.subarray(0, Math.max(0, all.length - offset));
    all.set(part, offset);
    offset += part.length;
  }
  return new TextDecoder().decode(all);
}

/* Disallow rules for our bot (or "*" when there is no group for us). Only the rules this reader needs. */
export function robotsAllows(robots: string, path: string, agent = "citemeritbot"): boolean {
  const groups: { agents: string[]; disallow: string[]; allow: string[] }[] = [];
  let current: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const match = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!match) continue;
    const [, field, value] = match;
    const key = field.toLowerCase();
    if (key === "user-agent") {
      if (!current || !lastWasAgent) groups.push((current = { agents: [], disallow: [], allow: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (!current) continue;
      if (key === "disallow" && value) current.disallow.push(value);
      if (key === "allow" && value) current.allow.push(value);
    }
  }
  const group = groups.find((g) => g.agents.some((a) => a !== "*" && agent.includes(a))) ?? groups.find((g) => g.agents.includes("*"));
  if (!group) return true;
  const longest = (rules: string[]) => Math.max(-1, ...rules.filter((r) => path.startsWith(r.replace(/\*.*$/, ""))).map((r) => r.length));
  const deny = longest(group.disallow);
  return deny < 0 || longest(group.allow) >= deny;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", "#39": "'" };

function decode(text: string): string {
  return text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z0-9#]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m);
}

export interface PageText {
  url: string;
  title: string;
  description: string;
  text: string;
}

/* The readable words of a page: title, meta description and body text without scripts or markup */
export function extractText(html: string, url: string, maxChars = 6_000): PageText {
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s+/g, " ").trim();
  const description = decode(
    html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i)?.[1] ??
      html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i)?.[1] ??
      ""
  ).trim();
  const body = decode(
    html
      .replace(/<head[\s>][\s\S]*?<\/head>/i, " ")
      .replace(/<(script|style|noscript|svg|template|iframe)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(br|\/p|\/div|\/li|\/h[1-6]|\/tr|\/section)[^>]*>/gi, "\n")
      .replace(/<[^>]+>/g, " ")
  )
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim();
  return { url, title: title.slice(0, 200), description: description.slice(0, 400), text: body.slice(0, maxChars) };
}

export interface SiteRead {
  domain: string;
  pages: PageText[];
  /* Pages we chose not to read, with why (robots.txt, missing, errors) */
  skipped: { url: string; reason: string }[];
}

export async function readSite(domain: string, deps: FetchDeps = {}): Promise<SiteRead> {
  const host = cleanDomain(domain);
  if (!host) throw new Error("That does not look like a public website address.");

  let robots = "";
  try {
    const res = await safeGet(`https://${host}/robots.txt`, deps);
    if (res && res.type.includes("text")) robots = res.body;
  } catch {
    /* No robots.txt is common; treat as allowed */
  }

  const pages: PageText[] = [];
  const skipped: SiteRead["skipped"] = [];
  for (const path of ["/", "/pricing"]) {
    const url = `https://${host}${path}`;
    if (!robotsAllows(robots, path)) {
      skipped.push({ url, reason: "robots.txt asks bots not to read it" });
      continue;
    }
    try {
      const res = await safeGet(url, deps);
      if (!res) skipped.push({ url, reason: "not found" });
      else if (!res.type.includes("html")) skipped.push({ url, reason: "not a web page" });
      else pages.push(extractText(res.body, res.url, path === "/" ? 6_000 : 3_000));
    } catch (error) {
      skipped.push({ url, reason: error instanceof Error ? error.message : "could not be read" });
    }
  }
  return { domain: host, pages, skipped };
}
