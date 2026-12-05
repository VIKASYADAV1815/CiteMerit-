/*
 * One email layout in the site's look: page grey background, no card around the content,
 * the hero's orange dither on top, Open Runde (falls back to the Apple system font), and the
 * metal-rimmed orange button. Tables and inline styles so Gmail, Apple Mail and Outlook agree.
 */

export const SITE = "https://www.citemerit.com";
export const SUPPORT_EMAIL = "support@citemerit.com";

const FONT = `'Open Runde', -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', Helvetica, Arial, sans-serif`;
const INK = "#141416";
const MUTED = "#6b6b72";
const PAGE = "#ededed";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export interface EmailContent {
  /* Shown next to the subject in most inboxes */
  preheader: string;
  heading: string;
  /* Plain text paragraphs; they are escaped here */
  paragraphs: string[];
  /* Short titled lists, e.g. "What changed" or "This week's actions" */
  sections?: { heading: string; items: string[] }[];
  /* A small heading + subheading right above the image, e.g. "See the loop in action" */
  imageCaption?: { title: string; subtitle: string };
  /* A full-width illustration between the intro text and the feature cards, e.g. workflow.png */
  image?: { file: string; width: number; height: number };
  /* Short feature highlights shown as cards, stacked on top of each other (email-safe, no CSS grid) */
  cards?: { title: string; body: string }[];
  button?: { label: string; href: string };
  /* Small grey line under the button */
  note?: string;
  /* A short personal sign-off with the founder's smile mark, e.g. "- Vikas, founder" */
  signature?: string;
  /* Extra footer link, e.g. unsubscribe */
  footerLink?: { label: string; href: string };
}

export interface EmailOptions {
  /* Where the images live. The live site by default; a local folder for previews. */
  assetBase?: string;
}

export function renderEmail(content: EmailContent, { assetBase = `${SITE}/email` }: EmailOptions = {}): string {
  const paragraphs = content.paragraphs
    .map(
      (text) =>
        `<p style="margin:0 0 14px;font-family:${FONT};font-size:15px;line-height:1.6;color:${MUTED};">${escapeHtml(text)}</p>`
    )
    .join("\n");

  const sections = (content.sections ?? [])
    .filter((section) => section.items.length > 0)
    .map(
      (section) => `<p style="margin:22px 0 8px;font-family:${FONT};font-size:12px;font-weight:500;letter-spacing:0.04em;text-transform:uppercase;color:#8d8d94;">${escapeHtml(section.heading)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
${section.items
  .map(
    (item) => `  <tr><td style="padding:9px 0;border-top:1px solid rgba(0,0,0,0.07);font-family:${FONT};font-size:14px;line-height:1.55;color:${INK};">${escapeHtml(item)}</td></tr>`
  )
  .join("\n")}
</table>`
    )
    .join("\n");

  const imageCaption = content.imageCaption
    ? `<p style="margin:26px 0 2px;font-family:${FONT};font-size:17px;font-weight:500;letter-spacing:-0.01em;color:${INK};">${escapeHtml(content.imageCaption.title)}</p>
<p style="margin:0 0 4px;font-family:${FONT};font-size:13.5px;line-height:1.5;color:${MUTED};">${escapeHtml(content.imageCaption.subtitle)}</p>`
    : "";

  const image = content.image
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:${content.imageCaption ? "10" : "26"}px 0 4px;">
  <tr><td align="center" style="padding:0;line-height:0;">
    <img src="${assetBase}/${content.image.file}" width="${content.image.width}" height="${content.image.height}" alt="" style="display:block;width:100%;max-width:${content.image.width}px;height:auto;border:0;">
  </td></tr>
</table>`
    : "";

  /* Same rim-plus-white-card look as the dashboard's own Card component, so this blends with
     the page instead of reading as a stray bordered box: a slightly darker grey rim (not a hard
     black-opacity border) around a plain white inner cell. */
  const cards = (content.cards ?? [])
    .map(
      (card) => `  <tr><td style="padding:0 0 10px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#e4e5e9;border-radius:14px;">
      <tr><td style="padding:3px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#ffffff;border-radius:11px;">
          <tr><td style="padding:16px 18px;">
            <p style="margin:0 0 4px;font-family:${FONT};font-size:14.5px;font-weight:500;color:${INK};">${escapeHtml(card.title)}</p>
            <p style="margin:0;font-family:${FONT};font-size:13.5px;line-height:1.55;color:${MUTED};">${escapeHtml(card.body)}</p>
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

  const button = content.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:22px 0 0;">
  <tr><td style="border-radius:11px;background-color:#e2582a;">
    <a href="${escapeHtml(content.button.href)}" target="_blank" style="display:inline-block;padding:13px 20px;border-radius:11px;border:1.5px solid #c8cad1;background-color:#e2582a;background-image:linear-gradient(#ec6c3d,#c94b1f);box-shadow:inset 0 1px 0 rgba(255,255,255,0.45),inset 0 -1px 0 rgba(0,0,0,0.16),0 10px 22px -10px rgba(150,45,10,0.7);font-family:${FONT};font-size:15px;font-weight:400;line-height:1;letter-spacing:-0.01em;color:#ffffff;text-decoration:none;">${escapeHtml(content.button.label)}&nbsp;&rarr;</a>
  </td></tr>
</table>`
    : "";

  const note = content.note
    ? `<p style="margin:16px 0 0;font-family:${FONT};font-size:12.5px;line-height:1.55;color:#8d8d94;">${escapeHtml(content.note)}</p>`
    : "";

  const signature = content.signature
    ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 0;">
  <tr>
    <td style="font-family:${FONT};font-size:14px;color:${INK};padding-right:6px;">${escapeHtml(content.signature)}</td>
    <td style="padding:0;line-height:0;"><img src="${assetBase}/smile.png" width="18" height="18" alt="" style="display:block;border:0;width:18px;height:18px;"></td>
  </tr>
</table>`
    : "";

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
@media (max-width:620px){.cm-pad{padding-left:22px !important;padding-right:22px !important;}.cm-h1{font-size:24px !important;}}
</style>
</head>
<body style="margin:0;padding:0;background-color:${PAGE};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${PAGE};">${escapeHtml(content.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${PAGE}" style="background-color:${PAGE};">
<tr><td align="center" style="padding:0;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">
  <tr><td style="padding:0;line-height:0;">
    <img src="${assetBase}/dither-banner.png" width="600" height="160" alt="" style="display:block;width:100%;max-width:600px;height:auto;border:0;">
  </td></tr>
  <tr><td class="cm-pad" style="padding:8px 40px 0;">
    <a href="${SITE}" target="_blank" style="text-decoration:none;"><img src="${assetBase}/logo.png" width="146" height="40" alt="CiteMerit" style="display:block;border:0;width:146px;height:40px;"></a>
  </td></tr>
  <tr><td class="cm-pad" style="padding:30px 40px 0;">
    <h1 class="cm-h1" style="margin:0 0 14px;font-family:${FONT};font-size:28px;font-weight:500;line-height:1.18;letter-spacing:-0.025em;color:${INK};">${escapeHtml(content.heading)}</h1>
    ${[paragraphs, imageCaption, image, sections, cardsTable, button, note, signature].filter(Boolean).join("\n    ")}
  </td></tr>
  <tr><td class="cm-pad" style="padding:40px 40px 44px;">
    <div style="height:1px;line-height:1px;background-color:rgba(0,0,0,0.08);">&nbsp;</div>
    <p style="margin:18px 0 0;font-family:${FONT};font-size:12px;line-height:1.6;color:#8d8d94;">CiteMerit: see who AI recommends instead of you, and what to fix.<br>Questions? Reply to this email or write to <a href="mailto:${SUPPORT_EMAIL}" style="color:#8d8d94;">${SUPPORT_EMAIL}</a>.${
      content.footerLink ? `<br><a href="${escapeHtml(content.footerLink.href)}" style="color:#8d8d94;">${escapeHtml(content.footerLink.label)}</a>` : ""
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
  return [
    content.heading,
    "",
    ...content.paragraphs.flatMap((p) => [p, ""]),
    ...(content.imageCaption ? [content.imageCaption.title, content.imageCaption.subtitle, ""] : []),
    ...(content.sections ?? []).filter((x) => x.items.length).flatMap((x) => [x.heading.toUpperCase(), ...x.items.map((i) => `- ${i}`), ""]),
    ...(content.cards ?? []).flatMap((c) => [c.title, c.body, ""]),
    ...(content.button ? [`${content.button.label}: ${content.button.href}`, ""] : []),
    ...(content.note ? [content.note, ""] : []),
    ...(content.signature ? [content.signature, ""] : []),
    "--",
    `CiteMerit. Questions? Write to ${SUPPORT_EMAIL}.`,
    ...(content.footerLink ? [`${content.footerLink.label}: ${content.footerLink.href}`] : []),
  ].join("\n");
}
