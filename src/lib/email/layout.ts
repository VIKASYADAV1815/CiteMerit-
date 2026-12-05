/*
 * Shared CiteMerit email layout: #ededed architectural canvas, seamless orange Bayer dither top,
 * Open Runde typography (graceful Apple/system sans fallback), borderless blended illustrations,
 * refined feature showcase trays, metal-rimmed orange CTA, and cursive founder sign-off.
 * Table-based with inline styles so Gmail, Apple Mail, and Outlook render consistently.
 */

export const SITE = "https://www.citemerit.com";
export const SUPPORT_EMAIL = "support@citemerit.com";

const FONT = `'Open Runde', -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif`;
const MONO = `'SFMono-Regular', ui-monospace, Menlo, Consolas, monospace`;
const INK = "#141416";
const BODY = "#54545c";
const MUTED = "#76767f";
const PAGE = "#ededed";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function cleanFirstName(name?: string | null): string {
  if (!name) return "";
  const trimmed = name.trim().replace(/\s+/g, " ");
  if (!trimmed) return "";
  return trimmed.split(" ")[0].slice(0, 60);
}

export function assetUrl(assetBase: string, file: string): string {
  if (assetBase === "cid:") return `cid:${file.replace(/\.[^.]+$/, "")}`;
  return `${assetBase.replace(/\/+$/, "")}/${file}`;
}

export interface EmailMetaPill {
  dotColor?: string;
  label: string;
  value: string;
  rightText?: string;
}

export interface EmailFeatureCard {
  image: { file: string; width: number; height: number; alt: string };
  title: string;
  body: string;
}

export interface EmailFounderSignoff {
  lead?: string;
  role?: string;
}

export interface EmailContent {
  /* Shown next to the subject in most inboxes */
  preheader: string;
  heading: string;
  /* Plain text paragraphs; escaped automatically */
  paragraphs: string[];
  /* Compact architectural status/context strip right under the intro */
  metaPill?: EmailMetaPill;
  /* Short titled lists, e.g. "What changed" or "This week's actions" */
  sections?: { heading: string; items: string[] }[];
  /* Clean HTML heading + subheading above the seamless main visual */
  imageCaption?: { title: string; subtitle: string };
  /* Seamless full-width illustration placed directly on #ededed (no card, no border) */
  image?: { file: string; width: number; height: number; alt?: string };
  /* Visual feature showcase trays (borderless transparent PNG + crisp HTML caption) */
  featureCards?: EmailFeatureCard[];
  /* Legacy text-only cards (still supported if needed) */
  cards?: { title: string; body: string }[];
  button?: { label: string; href: string };
  /* Small security/context metadata right beneath the button */
  buttonHint?: string;
  /* Where the primary CTA appears: "top" (right under intro/pill) or "bottom" (after visuals) */
  buttonPlacement?: "top" | "bottom";
  /* Small quiet line near the end */
  note?: string;
  /* Polished cursive founder lockup matching the landing page Founder Note section */
  founderSignoff?: boolean | EmailFounderSignoff;
  /* Legacy plain-text personal sign-off with small smile mark */
  signature?: string;
  /* Extra footer link, e.g. unsubscribe */
  footerLink?: { label: string; href: string };
}

export interface EmailOptions {
  /* Where images load from: live site URL by default, local path for previews, or "cid:" for inline attachments. */
  assetBase?: string;
}

export function renderEmail(content: EmailContent, { assetBase = `${SITE}/email` }: EmailOptions = {}): string {
  const imgSrc = (file: string) => assetUrl(assetBase, file);

  const paragraphs = content.paragraphs
    .map(
      (text) =>
        `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:1.62;color:${BODY};">${escapeHtml(text)}</p>`
    )
    .join("\n");

  const metaPill = content.metaPill
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:18px 0 0;background-color:#e2e3e8;border-radius:13px;">
  <tr><td style="padding:2px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-radius:11px;">
      <tr>
        <td style="padding:11px 15px;font-family:${FONT};font-size:13.5px;line-height:1.4;color:${INK};">
          <span style="display:inline-block;width:7px;height:7px;border-radius:99px;background-color:${content.metaPill.dotColor ?? "#10b981"};vertical-align:middle;margin-right:8px;"></span><span style="color:${MUTED};">${escapeHtml(content.metaPill.label)}</span><span style="color:#c4c4cc;">&nbsp;&middot;&nbsp;</span><strong style="font-weight:500;color:${INK};">${escapeHtml(content.metaPill.value)}</strong>
        </td>${
          content.metaPill.rightText
            ? `\n        <td align="right" style="padding:11px 15px 11px 8px;font-family:${MONO};font-size:11px;line-height:1.4;color:#15803d;white-space:nowrap;">${escapeHtml(content.metaPill.rightText)}</td>`
            : ""
        }
      </tr>
    </table>
  </td></tr>
</table>`
    : "";

  const buttonBlock = content.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:${content.buttonPlacement === "top" ? "22px" : "26px"} 0 0;">
  <tr><td style="border-radius:11px;background-color:#e2582a;">
    <a href="${escapeHtml(content.button.href)}" target="_blank" style="display:inline-block;padding:13px 22px;border-radius:11px;border:1.5px solid #c8cad1;background-color:#e2582a;background-image:linear-gradient(#ec6c3d,#c94b1f);box-shadow:inset 0 1px 0 rgba(255,255,255,0.45),inset 0 -1px 0 rgba(0,0,0,0.16),0 10px 22px -10px rgba(150,45,10,0.7);font-family:${FONT};font-size:15px;font-weight:500;line-height:1;letter-spacing:-0.01em;color:#ffffff;text-decoration:none;">${escapeHtml(content.button.label)}&nbsp;&rarr;</a>
  </td></tr>
</table>${
        content.buttonHint
          ? `\n<p style="margin:11px 0 0;font-family:${MONO};font-size:11.5px;line-height:1.5;color:${MUTED};">${escapeHtml(content.buttonHint)}</p>`
          : ""
      }`
    : "";

  const topDivider =
    content.buttonPlacement === "top" && (content.imageCaption || content.image || (content.featureCards?.length ?? 0) > 0)
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;">
  <tr><td style="height:1px;line-height:1px;background-color:#dcdce0;font-size:1px;">&nbsp;</td></tr>
</table>`
      : "";

  const imageCaption = content.imageCaption
    ? `<p style="margin:${content.buttonPlacement === "top" ? "26px" : "30px"} 0 4px;font-family:${FONT};font-size:18.5px;font-weight:500;line-height:1.25;letter-spacing:-0.02em;color:${INK};">${escapeHtml(content.imageCaption.title)}</p>
<p style="margin:0 0 12px;font-family:${FONT};font-size:13.5px;line-height:1.55;color:${BODY};">${escapeHtml(content.imageCaption.subtitle)}</p>`
    : "";

  /* Seamless illustration directly on #ededed: ZERO box, ZERO border, ZERO background fill */
  const image = content.image
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:${content.imageCaption ? "6px" : "26px"} 0 8px;">
  <tr><td align="center" style="padding:0;line-height:0;background:transparent;">
    <img src="${imgSrc(content.image.file)}" width="${content.image.width}" height="${content.image.height}" alt="${escapeHtml(content.image.alt ?? "")}" style="display:block;width:100%;max-width:${content.image.width}px;height:auto;border:0;outline:none;text-decoration:none;">
  </td></tr>
</table>`
    : "";

  const sections = (content.sections ?? [])
    .filter((section) => section.items.length > 0)
    .map(
      (section) => `<p style="margin:24px 0 8px;font-family:${FONT};font-size:12px;font-weight:500;letter-spacing:0.04em;text-transform:uppercase;color:${MUTED};">${escapeHtml(section.heading)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${section.items
  .map(
    (item) => `  <tr><td style="padding:9px 0;border-top:1px solid #dcdce0;font-family:${FONT};font-size:14px;line-height:1.55;color:${INK};">${escapeHtml(item)}</td></tr>`
  )
  .join("\n")}
</table>`
    )
    .join("\n");

  /* Visual feature trays: clean #ffffff inner surface framed by soft #e2e3e8 rim matching the site,
     hosting borderless transparent PNG artwork on top and crisp HTML typography below. */
  const featureCardsHtml = (content.featureCards ?? [])
    .map(
      (card) => `  <tr><td style="padding:0 0 14px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e2e3e8;border-radius:18px;">
      <tr><td style="padding:3px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-radius:15px;">
          <tr><td align="center" class="cm-card-media" style="padding:18px 18px 8px;line-height:0;">
            <img src="${imgSrc(card.image.file)}" width="${card.image.width}" height="${card.image.height}" alt="${escapeHtml(card.image.alt)}" style="display:block;width:100%;max-width:${card.image.width}px;height:auto;border:0;outline:none;text-decoration:none;">
          </td></tr>
          <tr><td class="cm-card-copy" style="padding:8px 22px 20px;">
            <p style="margin:0 0 5px;font-family:${FONT};font-size:16px;font-weight:500;line-height:1.25;letter-spacing:-0.018em;color:${INK};">${escapeHtml(card.title)}</p>
            <p style="margin:0;font-family:${FONT};font-size:13.5px;line-height:1.56;color:${BODY};">${escapeHtml(card.body)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr>`
    )
    .join("\n");

  const featureCardsTable = featureCardsHtml
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 0;">
${featureCardsHtml}
</table>`
    : "";

  const cards = (content.cards ?? [])
    .map(
      (card) => `  <tr><td style="padding:0 0 10px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e4e5e9;border-radius:14px;">
      <tr><td style="padding:3px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-radius:11px;">
          <tr><td style="padding:16px 18px;">
            <p style="margin:0 0 4px;font-family:${FONT};font-size:14.5px;font-weight:500;color:${INK};">${escapeHtml(card.title)}</p>
            <p style="margin:0;font-family:${FONT};font-size:13.5px;line-height:1.55;color:${BODY};">${escapeHtml(card.body)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </td></tr>`
    )
    .join("\n");

  const cardsTable = cards
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 0;">
${cards}
</table>`
    : "";

  const note = content.note
    ? `<p style="margin:18px 0 0;font-family:${FONT};font-size:12.5px;line-height:1.58;color:${MUTED};">${escapeHtml(content.note)}</p>`
    : "";

  let signoffHtml = "";
  if (content.founderSignoff) {
    const cfg: EmailFounderSignoff = typeof content.founderSignoff === "object" ? content.founderSignoff : {};
    const lead = cfg.lead
      ? `<p style="margin:0 0 12px;font-family:${FONT};font-size:14px;line-height:1.5;color:${BODY};">${escapeHtml(cfg.lead)}</p>`
      : "";
    const role = cfg.role ?? "Founder, CiteMerit";
    signoffHtml = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 0;">
  <tr><td style="padding:22px 0 0;border-top:1px solid #dcdce0;">
    ${lead}<table role="presentation" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td valign="middle" style="padding:0 12px 0 0;line-height:0;">
          <img src="${imgSrc("founder-avatar.png")}" width="46" height="46" alt="Vikas Yadav" style="display:block;border:0;width:46px;height:46px;">
        </td>
        <td valign="middle" style="padding:0;">
          <img src="${imgSrc("founder-signature.png")}" width="141" height="25" alt="Vikas Yadav" style="display:block;border:0;width:141px;height:25px;">
          <p style="margin:4px 0 0;font-family:${FONT};font-size:12px;line-height:1.35;color:${MUTED};">${escapeHtml(role)}</p>
        </td>
      </tr>
    </table>
  </td></tr>
</table>`;
  } else if (content.signature) {
    signoffHtml = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0;">
  <tr>
    <td style="font-family:${FONT};font-size:14px;color:${INK};padding-right:6px;">${escapeHtml(content.signature)}</td>
    <td style="padding:0;line-height:0;"><img src="${imgSrc("smile.png")}" width="18" height="18" alt="" style="display:block;border:0;width:18px;height:18px;"></td>
  </tr>
</table>`;
  }

  const topButton = content.buttonPlacement === "top" ? buttonBlock : "";
  const bottomButton = content.buttonPlacement === "top" ? "" : buttonBlock;

  const bodyBlocks = [
    paragraphs,
    metaPill,
    topButton,
    topDivider,
    imageCaption,
    image,
    sections,
    featureCardsTable,
    cardsTable,
    bottomButton,
    note,
    signoffHtml,
  ]
    .filter(Boolean)
    .join("\n    ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${escapeHtml(content.heading)}</title>
<style>
@font-face{font-family:'Open Runde';font-weight:400;src:url('${SITE}/fonts/OpenRunde-Regular.woff2') format('woff2');}
@font-face{font-family:'Open Runde';font-weight:500;src:url('${SITE}/fonts/OpenRunde-Medium.woff2') format('woff2');}
body{margin:0;padding:0;background:${PAGE};-webkit-text-size-adjust:100%;}
a{color:${INK};}
@media (max-width:620px){
  .cm-pad{padding-left:20px !important;padding-right:20px !important;}
  .cm-h1{font-size:25px !important;}
  .cm-card-media{padding:14px 12px 6px !important;}
  .cm-card-copy{padding:6px 16px 16px !important;}
}
</style>
</head>
<body style="margin:0;padding:0;background-color:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAGE};">${escapeHtml(content.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAGE}" style="background-color:${PAGE};">
<tr><td align="center" style="padding:0;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
  <tr><td style="padding:0;line-height:0;">
    <img src="${imgSrc("dither-banner.png")}" width="600" height="160" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;">
  </td></tr>
  <tr><td class="cm-pad" style="padding:8px 40px 0;">
    <a href="${SITE}" target="_blank" style="text-decoration:none;"><img src="${imgSrc("logo.png")}" width="146" height="40" alt="CiteMerit" style="display:block;border:0;width:146px;height:40px;"></a>
  </td></tr>
  <tr><td class="cm-pad" style="padding:28px 40px 0;">
    <h1 class="cm-h1" style="margin:0 0 14px;font-family:${FONT};font-size:29px;font-weight:500;line-height:1.16;letter-spacing:-0.028em;color:${INK};">${escapeHtml(content.heading)}</h1>
    ${bodyBlocks}
  </td></tr>
  <tr><td class="cm-pad" style="padding:36px 40px 44px;">
    <div style="height:1px;line-height:1px;background-color:#dcdce0;">&nbsp;</div>
    <p style="margin:18px 0 0;font-family:${FONT};font-size:12px;line-height:1.62;color:${MUTED};">CiteMerit — see who AI recommends instead of you, and what to fix.<br>Questions? Reply directly to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:${MUTED};text-decoration:underline;">${SUPPORT_EMAIL}</a>.${
      content.footerLink ? `<br><a href="${escapeHtml(content.footerLink.href)}" style="color:${MUTED};text-decoration:underline;">${escapeHtml(content.footerLink.label)}</a>` : ""
    }</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

/* The same message as plain text, for clients that do not show HTML and for spam filters */
export function renderText(content: EmailContent): string {
  const signoffText = content.founderSignoff
    ? [
        ...(typeof content.founderSignoff === "object" && content.founderSignoff.lead ? [content.founderSignoff.lead] : []),
        `Vikas Yadav — ${typeof content.founderSignoff === "object" && content.founderSignoff.role ? content.founderSignoff.role : "Founder, CiteMerit"}`,
        "",
      ]
    : content.signature
      ? [content.signature, ""]
      : [];

  return [
    content.heading,
    "",
    ...content.paragraphs.flatMap((p) => [p, ""]),
    ...(content.metaPill ? [`${content.metaPill.label}: ${content.metaPill.value}`, ""] : []),
    ...(content.button && content.buttonPlacement === "top"
      ? [`${content.button.label}: ${content.button.href}`, ...(content.buttonHint ? [content.buttonHint] : []), ""]
      : []),
    ...(content.imageCaption ? [content.imageCaption.title, content.imageCaption.subtitle, ""] : []),
    ...(content.sections ?? []).filter((x) => x.items.length).flatMap((x) => [x.heading.toUpperCase(), ...x.items.map((i) => `- ${i}`), ""]),
    ...(content.featureCards ?? []).flatMap((c) => [c.title, c.body, ""]),
    ...(content.cards ?? []).flatMap((c) => [c.title, c.body, ""]),
    ...(content.button && content.buttonPlacement !== "top"
      ? [`${content.button.label}: ${content.button.href}`, ...(content.buttonHint ? [content.buttonHint] : []), ""]
      : []),
    ...(content.note ? [content.note, ""] : []),
    ...signoffText,
    "--",
    `CiteMerit. Questions? Write to ${SUPPORT_EMAIL}.`,
    ...(content.footerLink ? [`${content.footerLink.label}: ${content.footerLink.href}`] : []),
  ].join("\n");
}
