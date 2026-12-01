# 🎨 DESIGN.md — Master Design System & UI Specification
> Custom Design System compiled for **CiteSniper** — AI Search (GEO) & Reddit Buyer Hijacker SaaS.
> **Final Locked Brand Theme (Updated):** **`#ededed` (Light Architectural Base)** + **`#DFDFDF` (Container Wells)** + **`#ffffff` (Inner Cards)** + **`#141416` (Primary Ink)** + **`#B6F500` (Acid Lime Primary Accent)** + **Self-Hosted `Open Runde` Typography**.
> *(Note: Sections below retain the original dark-mode token reference; see the **Final Locked Light-Mode Override & Decision Log** in `SAAS_MASTER_BLUEPRINT.md` Section 10 and `src/app/globals.css` for the active production tokens.)*

---

## 1. Color System (Our `#0A0A0A` & `#B6F500` Theme)

The color system uses a 50–950 scale adapted to our **Acid Lime (`#B6F500`)** brand accent and **Carbon Void (`#0A0A0A`)** dark surface architecture, alongside semantic status tokens.

### Primary & Accent (`#B6F500` Acid Lime Scale)

| Shade | Hex | Token Variable | Usage |
|-------|-----|----------------|-------|
| 50 | `#f7fee7` | `--color-primary-50` | Subtle lime tint |
| 100 | `#ecfccb` | `--color-primary-100` | High-contrast lime highlight text |
| 200 | `#d9f99d` | `--color-primary-200` | Hover glow / light badge text |
| 300 | `#c7f758` | `--color-primary-300` | Primary button hover state |
| **400 (Brand Core)** | **`#B6F500`** | **`--color-primary-400`** | **Main Brand Accent, Primary CTA, Active Indicators** |
| 500 | `#9cd400` | `--color-primary-500` | Primary button active/pressed state |
| 600 | `#78a600` | `--color-primary-600` | Dark lime border accent |
| 700 | `#597c00` | `--color-primary-700` | Muted lime stroke |
| 800 | `#3e5600` | `--color-primary-800` | Subtle badge border on dark |
| 900 | `#263600` | `--color-primary-900` | Lime badge surface fill (`rgba(182, 245, 0, 0.12)`) |
| 950 | `#131c00` | `--color-primary-950` | Deep lime tint background |

### Neutral & Dark Surfaces (Anchored on `#0A0A0A`)

| Shade | Hex | Token Variable | Usage |
|-------|-----|----------------|-------|
| 50 | `#f7f7f7` | `--color-neutral-50` | Primary Heading & High-Contrast Text |
| 100 | `#f0f0f0` | `--color-neutral-100` | Primary Body Text |
| 200 | `#dbdbdb` | `--color-neutral-200` | Secondary Body Text |
| 300 | `#c2c2c2` | `--color-neutral-300` | Subdued Label Text |
| 400 | `#9e9e9e` | `--color-neutral-400` | Muted Text / Table Headers |
| 500 | `#808080` | `--color-neutral-500` | Placeholder / Metadata Text |
| 600 | `#6b6b6b` | `--color-neutral-600` | Disabled Text / Subtle Icons |
| 700 | `#575757` | `--color-neutral-700` | Active Border / Focus Hairline |
| 800 | `#262626` | `--color-neutral-800` | Default Card & Divider Hairline Border |
| 900 | `#141414` | `--color-neutral-900` | Elevated Card / Sidebar / Modal Surface |
| 950 | `#0f0f0f` | `--color-neutral-950` | Secondary Section Surface |
| **Base Void** | **`#0A0A0A`** | **`--color-bg-base`** | **Main Application & Landing Page Background** |

### Semantic Intents

| Intent | Hex | Token Variable | Usage |
|--------|-----|----------------|-------|
| **Success** | `#22c55e` | `--color-success` | Ranked #1, Thread Hijacked, High Score |
| **Warning** | `#f59e0b` | `--color-warning` | Medium Visibility, Competitor Ahead |
| **Error**   | `#ef4444` | `--color-error` | Brand Invisible (0%), Critical Alert |

---

## 2. Typography (Extracted from Design MD #1)

### Font Families

- **Sans (Body & UI Controls):** `Geist Variable, system-ui, sans-serif`
- **Display (Hero & Section Headings):** `Geist Variable` (tight tracking `-0.03em`)
- **Mono (Scores, Ranks, Prompts, Metrics & Code):** `Geist Mono Variable`

### Font Sizes

| Scale | Value | Pixel Equivalent | Token Variable | Typical Usage |
|-------|-------|------------------|----------------|---------------|
| `xs` | `0.563rem` | `~9px` | `--font-size-xs` | Micro tags, uppercase status pills |
| `sm` | `0.875rem` | `14px` | `--font-size-sm` | Compact dashboard tables, buttons, inputs, secondary copy |
| `base` | `1.25rem` | `20px` | `--font-size-base` | Lead paragraphs, card titles |
| `lg` | `1.75rem` | `28px` | `--font-size-lg` | Section sub-headers, metric values |
| `xl` | `2.25rem` | `36px` | `--font-size-xl` | Dashboard page titles, large KPI numbers |
| `2xl` | `2.75rem` | `44px` | `--font-size-2xl` | Landing page section headings |
| `3xl` | `3.5rem` | `56px` | `--font-size-3xl` | Hero display headlines |
| `4xl` | `6.5rem` | `104px` | `--font-size-4xl` | Giant hero statement / AI Visibility Score display |

### Font Weights

| Name | Weight | Token Variable | Usage |
|------|--------|----------------|-------|
| `normal` | `400` | `--font-weight-normal` | Standard body descriptions & Reddit post snippets |
| `medium` | `500` | `--font-weight-medium` | Navigation links, input text, table cells |
| `w550` | `550` | `--font-weight-w550` | **Primary & Secondary Buttons, crisp UI labels** |
| `semibold` | `600` | `--font-weight-semibold` | Card titles, sub-headings, badges |
| `bold` | `700` | `--font-weight-bold` | Hero headlines, KPI score counters |

---

## 3. Spacing & Sizing Scale (Extracted from Design MD #1)

| Scale | Value | Pixels | Token Variable |
|-------|-------|--------|----------------|
| `0` | `0` | `0px` | `--spacing-0` |
| `1` | `0.25rem` | `4px` | `--spacing-1` |
| `2` | `0.5rem` | `8px` | `--spacing-2` |
| `3` | `0.75rem` | `12px` | `--spacing-3` |
| `4` | `1rem` | `16px` | `--spacing-4` |
| `6` | `1.5rem` | `24px` | `--spacing-6` |
| `8` | `2rem` | `32px` | `--spacing-8` |

---

## 4. Borders, Radius & Tactile Shadows (Extracted from Design MD #1)

### Border Radius

| Name | Value | Token Variable | Usage |
|------|-------|----------------|-------|
| `none` | `0` | `--radius-none` | Sharp grid cells |
| `sm` | `0.375rem` (`6px`) | `--radius-sm` | Compact badges, keyboard shortcuts, micro buttons |
| `md` | `0.5rem` (`8px`) | `--radius-md` | **Standard Buttons, Inputs, Dropdowns** |
| `lg` | `0.625rem` (`10px`) | `--radius-lg` | **Large Hero CTA Buttons, Dashboard Cards** |
| `xl` | `0.875rem` (`14px`) | `--radius-xl` | Modals, Feature Containers, Audit Report Cards |
| `2xl` | `50%` | `--radius-2xl` | Circular avatars / status dots |
| `full` | `9999px` | `--radius-full` | Pill badges, toggle switches |

### Shadows (Tactile Inset + Dark Elevation)

| Name | Value | Token Variable | Usage |
|------|-------|----------------|-------|
| `sm` | `rgba(255, 255, 255, 0.08) 0px 0px 0px 0.5px` | `--shadow-sm` | Ultra-thin hairline border around dark cards |
| `md` *(Tactile Button Inset)* | `rgba(255, 255, 255, 0.22) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.5) 0px 1px 0px 0px inset, rgba(255, 255, 255, 0.12) 0px -1px 0px 0px inset` | `--shadow-md` | **Signature 3D bevel highlight on Primary & Secondary Buttons** |
| `lg` | `rgba(0, 0, 0, 0.4) 0px 0px 0px 1px, rgba(0, 0, 0, 0.6) 0px 1px 2px 0px` | `--shadow-lg` | Subtle card resting shadow |
| `xl` *(Dark Glass Panel)* | `rgba(255, 255, 255, 0.055) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.8) 0px 0px 0px 1px, rgba(0, 0, 0, 0.6) 0px 10.296px 27.456px 0px` | `--shadow-xl` | **Elevated Dashboard Cards, Modals & Floating Panels** |

---

## 5. Button System Specification (Combining MD #1 Tokens + `#B6F500` / `#0A0A0A`)

All buttons use `font-family: Geist Variable`, `font-weight: 550` (`--font-weight-w550`), `font-size: 0.875rem` (`--font-size-sm`), tight letter-spacing (`-0.01em`), and the signature tactile inset highlight (`--shadow-md`).

### 1. Primary CTA Button (`btn-primary`)
- **Background:** `#B6F500` (`--color-primary-400`)
- **Text Color:** `#0A0A0A` (Pure carbon black for maximum contrast & legibility)
- **Font Weight:** `550` (`--font-weight-w550`)
- **Border Radius:** `0.5rem` (`--radius-md`) for dashboard, `0.625rem` (`--radius-lg`) for hero CTA
- **Box Shadow:** `rgba(255, 255, 255, 0.35) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.25) 0px -1px 0px 0px inset, 0 0 20px -4px rgba(182, 245, 0, 0.35)`
- **Hover State:** Background `#c7f758` (`--color-primary-300`), glow intensifies `0 0 26px -2px rgba(182, 245, 0, 0.5)`, `translateY(-0.5px)`
- **Active State:** Background `#9cd400` (`--color-primary-500`), `translateY(0)`

### 2. Secondary Dark Tactile Button (`btn-secondary`)
- **Background:** `#141414` (`--color-neutral-900`)
- **Text Color:** `#f7f7f7` (`--color-neutral-50`)
- **Border Radius:** `0.5rem` (`--radius-md`)
- **Box Shadow:** `rgba(255, 255, 255, 0.12) 0px 0px 0px 1px inset, rgba(255, 255, 255, 0.18) 0px 1px 0px 0px inset, rgba(0, 0, 0, 0.5) 0px -1px 0px 0px inset`
- **Hover State:** Background `#1f1f1f`, inner border brightens to `rgba(182, 245, 0, 0.35)`

### 3. Ghost / Action Pill Button (`btn-ghost`)
- **Background:** `transparent`
- **Text Color:** `#c2c2c2` (`--color-neutral-300`)
- **Border Radius:** `0.375rem` (`--radius-sm`)
- **Hover State:** Background `rgba(255, 255, 255, 0.05)`, Text `#B6F500`

---
*(Waiting for next Design MD inputs to append Layout, Cards, Tables, Animations & Component specifications...)*


---

## 6. Landing Page Hero Background: WebGL Bayer Dither Field (`DitherField`)

> **Source:** `designs.here/designs/dither-field/`
> **Theme Adaptation:** Blue (`#2563ff`) and White (`#fff`) replaced with our **Acid Lime (`#B6F500`)** dither clouds over **Carbon Void (`#0A0A0A`)** background via `--dh-*` CSS custom properties.

### Theme Variable Overrides (Set on Root / Hero Wrapper)
```css
:root {
  --dh-bg: #0A0A0A;
  --dh-fg: #f7f7f7;
  --dh-accent: #B6F500;
  --dh-on-accent: #0A0A0A;
  --dh-muted: #9e9e9e;
  --dh-faint: #575757;
  --dh-well: #0f0f0f;
  --dh-raised: #141414;
  --dh-edge: #262626;
}
```

### `dither-field.jsx` / `DitherField.tsx`
```jsx
import { useEffect, useRef } from "react";
import "./dither-field.css";

const FRAGMENT = `precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_colour;
#define PX (1.0 / u_size.y)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p = p * 2.02 + vec2(17.1, 9.2);
    weight *= 0.5;
  }
  return value;
}
float grain() {
  return hash(gl_FragCoord.xy * 0.731 + floor(u_time * 12.0) * 1.37) - 0.5;
}

float bayer2(vec2 a) {
  a = mod(a, 2.0);
  return 2.0 * a.x + 3.0 * a.y - 4.0 * a.x * a.y;
}
float bayer4(vec2 a) {
  return (4.0 * bayer2(a) + bayer2(floor(a / 2.0)) + 0.5) / 16.0;
}

float scene(vec2 uv, float aspect, float t) {
  float size = max(3.0, floor(u_size.y / 140.0));
  vec2 grid = gl_FragCoord.xy / size;
  vec2 cell = floor(grid);
  vec2 centre = cell * size / u_size.y;
  float tone = noise(centre * 1.4 + vec2(t * 0.06, 0.0)) * 0.6 + noise(centre * 3.0 - vec2(0.0, t * 0.05)) * 0.4;
  tone = smoothstep(0.3, 0.74, tone);
  return step(bayer4(cell), tone) * 0.62;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  float ink = clamp(scene(uv, u_size.x / u_size.y, u_time), 0.0, 1.0);
  gl_FragColor = vec4(u_colour * ink, ink);
}`;

export function DitherField({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return;
    const compile = (type, source) => {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      return part;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }"));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "u_size");
    const time = gl.getUniformLocation(program, "u_time");
    const tone = gl.getUniformLocation(program, "u_colour");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let seen = true;

    const draw = (now) => {
      frame = 0;
      const css = getComputedStyle(canvas).color;
      const parts = css.match(/[\d.]+/g).slice(0, 3).map(Number);
      gl.uniform3fv(tone, css.startsWith("color(") ? parts : parts.map((part) => part / 255));
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, still ? 8 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen && !still) frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const sized = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 2);
      gl.viewport(0, 0, canvas.width, canvas.height);
      start();
    });
    const watched = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    sized.observe(canvas);
    watched.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
    };
  }, []);

  return (
    <section className="dh-dither">
      <canvas ref={ref} className="dh-dither-art" aria-hidden="true" />
      <div className="dh-dither-content">{children}</div>
    </section>
  );
}
```

### `dither-field.css` (With `#0A0A0A` & `#B6F500` Fallbacks)
```css
.dh-dither {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  min-height: 720px;
  background: var(--dh-bg, #0A0A0A);
  color: var(--dh-fg, #f7f7f7);
  font-size: 14px;
  line-height: 1.5;
}
.dh-dither-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  /* The drawing takes our Acid Lime #B6F500 colour. */
  color: var(--dh-accent, #B6F500);
  pointer-events: none;
  -webkit-mask-image: radial-gradient(ellipse 80% 90% at 50% 50%, #000 45%, transparent 100%);
  mask-image: radial-gradient(ellipse 80% 90% at 50% 50%, #000 45%, transparent 100%);
}
.dh-dither-content {
  position: relative;
  isolation: isolate;
  padding: 32px;
  text-align: center;
}
/* A soft dark clearing behind the words, so they stay crisp & easy to read. */
.dh-dither-content::before {
  content: "";
  position: absolute;
  inset: -24px -96px;
  z-index: -1;
  background: radial-gradient(closest-side, var(--dh-bg, #0A0A0A) 45%, transparent);
}
.dh-dither h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.04em;
}
.dh-dither p {
  max-width: 360px;
  margin: 14px auto 0;
  color: var(--dh-muted, #9e9e9e);
  font-size: 15px;
}
@media (max-width: 640px) {
  .dh-dither h1 { font-size: 32px; }
}
```


---

## 7. Primary Signature Button: Brushed-Metal Rim Button (`RimButton`)

> **Source:** `designs.here/designs/rim-button/`
> **Theme Adaptation:** Uses `--dh-accent: #B6F500` (Acid Lime fill with brushed-metal rim) and `--dh-on-accent: #0A0A0A` (crisp carbon text on lime), plus the `white` variant (`white={true}`) for secondary hero actions.

### `rim-button.jsx` / `RimButton.tsx`
```jsx
import "./rim-button.css";

const arrow = (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M4 12H20M14 18L20 12L14 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* white gives the pale version. withArrow adds the arrow that nudges forward on hover. */
export function RimButton({ white = false, withArrow = false, children, ...rest }) {
  return (
    <button className={"dh-rim-button" + (white ? " dh-rim-button--white" : "")} type="button" {...rest}>
      {children}
      {withArrow && arrow}
    </button>
  );
}
```

### `rim-button.css` (Adapted to `#B6F500` & `#0A0A0A`)
```css
.dh-rim-button {
  --dh-rim-button-colour: var(--dh-accent, #B6F500);
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  height: 2.9em;
  padding: 0 1.15em;
  /* The rim: a strip of brushed metal showing round a fill that stops short of the edge. */
  border: 1.5px solid transparent;
  border-radius: 0.8em;
  background:
    linear-gradient(in oklab, color-mix(in oklab, var(--dh-rim-button-colour), #fff 18%), color-mix(in oklab, var(--dh-rim-button-colour), #000 24%)) padding-box,
    linear-gradient(in oklab 160deg, #fff 0%, #b7b9c1 26%, #f7f7f9 48%, #9a9ca5 72%, #e3e4e8 100%) border-box;
  box-shadow:
    inset 0 1px 0 rgb(255 255 255 / 0.35),
    inset 0 -1px 0 rgb(0 0 0 / 0.18),
    0 1px 2px rgb(0 0 0 / 0.12),
    0 0.7em 1.5em -0.7em color-mix(in srgb, var(--dh-rim-button-colour) 70%, #000);
  color: var(--dh-on-accent, #0A0A0A);
  font-family: inherit;
  font-size: 0.875em;
  font-weight: 550;
  line-height: 1;
  letter-spacing: -0.01em;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 150ms cubic-bezier(0.23, 1, 0.32, 1), filter 150ms cubic-bezier(0.23, 1, 0.32, 1);
}
.dh-rim-button svg {
  width: 1em;
  height: 1em;
  transition: transform 200ms cubic-bezier(0.23, 1, 0.32, 1);
}
.dh-rim-button--white {
  background:
    linear-gradient(#fff, #f6f6f7) padding-box,
    linear-gradient(in oklab 160deg, #fff 0%, #b7b9c1 26%, #f7f7f9 48%, #9a9ca5 72%, #e3e4e8 100%) border-box;
  box-shadow:
    inset 0 1px 0 #fff,
    inset 0 -1px 0 rgb(0 0 0 / 0.04),
    0 1px 2px rgb(0 0 0 / 0.12),
    0 0.7em 1.5em -0.7em rgb(0 0 0 / 0.6);
  color: #0A0A0A;
  font-weight: 500;
}
.dh-rim-button:active {
  transform: scale(0.97);
}
.dh-rim-button:focus-visible {
  outline: 2px solid var(--dh-accent, #B6F500);
  outline-offset: 3px;
}
@media (hover: hover) {
  .dh-rim-button:hover {
    filter: brightness(1.07);
  }
  .dh-rim-button--white:hover {
    filter: brightness(0.98);
  }
  .dh-rim-button:hover svg {
    transform: translateX(2px);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dh-rim-button,
  .dh-rim-button svg {
    transition: none;
  }
}

.dh-rim-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.7em;
}
```

---

## 8. Pre-Footer Final CTA Section: WebGL Eclipse Horizon (`Eclipse`)

> **Source:** `designs.here/designs/eclipse/`
> **Placement:** Section right above the Landing Page Footer ("Ready to hijack your AI search rankings?").
> **Theme Adaptation:** Uses `#0A0A0A` dark void background with `#B6F500` (`--dh-accent`) Acid Lime light breaking over the planetary rim.

### `eclipse.jsx` / `Eclipse.tsx`
```jsx
import { useEffect, useRef } from "react";
import "./eclipse.css";

const FRAGMENT = `precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_colour;
#define PX (1.0 / u_size.y)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p = p * 2.02 + vec2(17.1, 9.2);
    weight *= 0.5;
  }
  return value;
}
float grain() {
  return hash(gl_FragCoord.xy * 0.731 + floor(u_time * 12.0) * 1.37) - 0.5;
}

vec3 scene(vec2 uv, float aspect, float t, vec3 colour) {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec2 centre = vec2(aspect * 0.5, -1.2);
  vec2 from = p - centre;
  float edge = length(from) - 1.56;
  float around = atan(from.x, from.y);
  float bright = 0.16 + 0.84 * exp(-pow((around - 0.16 * sin(t * 0.3)) * 2.6, 2.0));

  vec3 hot = mix(colour, vec3(1.0), 0.75);
  vec3 c = vec3(0.039, 0.039, 0.039);
  float outside = step(0.0, edge);
  c += colour * exp(-max(edge, 0.0) * 4.2) * outside * 0.6 * bright;
  c += colour * exp(-max(edge, 0.0) * 14.0) * outside * 0.7 * bright;
  c += colour * exp(edge * 16.0) * (1.0 - outside) * 0.3 * bright;
  c += hot * exp(-abs(edge) * 130.0) * 1.25 * bright;
  return c + grain() * (0.035 + 0.05 * bright * exp(-abs(edge) * 3.0));
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  gl_FragColor = vec4(scene(uv, u_size.x / u_size.y, u_time, u_colour), 1.0);
}`;

export function Eclipse({ children }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return;
    const compile = (type, source) => {
      const part = gl.createShader(type);
      gl.shaderSource(part, source);
      gl.compileShader(part);
      return part;
    };
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }"));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
    const size = gl.getUniformLocation(program, "u_size");
    const time = gl.getUniformLocation(program, "u_time");
    const tone = gl.getUniformLocation(program, "u_colour");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let seen = true;

    const draw = (now) => {
      frame = 0;
      const css = getComputedStyle(canvas).color;
      const parts = css.match(/[\d.]+/g).slice(0, 3).map(Number);
      gl.uniform3fv(tone, css.startsWith("color(") ? parts : parts.map((part) => part / 255));
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, still ? 8 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (seen && !still) frame = requestAnimationFrame(draw);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const sized = new ResizeObserver(() => {
      canvas.width = canvas.clientWidth * 1;
      canvas.height = canvas.clientHeight * 1;
      gl.viewport(0, 0, canvas.width, canvas.height);
      start();
    });
    const watched = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
    });
    sized.observe(canvas);
    watched.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
    };
  }, []);

  return (
    <section className="dh-eclipse">
      <canvas ref={ref} className="dh-eclipse-art" aria-hidden="true" />
      <div className="dh-eclipse-content">{children}</div>
    </section>
  );
}
```

### `eclipse.css` (With `#0A0A0A` & `#B6F500` Fallbacks)
```css
.dh-eclipse {
  position: relative;
  display: grid;
  place-items: center;
  overflow: hidden;
  min-height: 720px;
  background: var(--dh-bg, #0A0A0A);
  color: var(--dh-fg, #f7f7f7);
  font-size: 14px;
  line-height: 1.5;
}
.dh-eclipse-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  /* The glowing planetary rim takes our Acid Lime #B6F500 colour. */
  color: var(--dh-accent, #B6F500);
  pointer-events: none;
}
.dh-eclipse-content {
  position: relative;
  isolation: isolate;
  padding: 32px;
  text-align: center;
  margin-bottom: 14%;
}
.dh-eclipse h1 {
  margin: 0;
  font-size: 44px;
  font-weight: 500;
  line-height: 1.08;
  letter-spacing: -0.04em;
}
.dh-eclipse p {
  max-width: 360px;
  margin: 14px auto 0;
  color: rgb(255 255 255 / 0.72);
  font-size: 15px;
}
@media (max-width: 640px) {
  .dh-eclipse h1 { font-size: 32px; }
}
```

---

## 9. Interactive Toggles & Filter Tabs: Sliding Segmented Control (`SegmentedControl`)

> **Source:** `designs.here/designs/segmented-control/`
> **Usage Across App:**
> 1. **Filter Tabs** on Live Buyer Feed (`All High Intent`, `Buying Intent`, `Competitor Complaints`, `Recommendations`)
> 2. **Reply Mode Switcher** (`No-Link Value`, `Soft Pitch`, `Direct DM`)
> 3. **Billing Toggle** (`Monthly Billing`, `Annual — Save 20%`)
> **Theme Adaptation:** Dark recessed track (`--dh-well: #141414`) with elevated sliding thumb (`--dh-raised: #222222`, `--dh-edge: rgba(182, 245, 0, 0.35)` or `#2e2e2e`, active text `#B6F500` / `#f7f7f7`).

### `segmented-control.jsx` / `SegmentedControl.tsx`
```jsx
import { useLayoutEffect, useRef } from "react";
import "./segmented-control.css";

export function SegmentedControl({ options, value, onChange, label }) {
  const group = useRef(null);
  const first = useRef(true);

  useLayoutEffect(() => {
    const element = group.current;
    const place = (animate) => {
      const picked = element.querySelector('[aria-checked="true"]');
      if (!picked) return;
      element.toggleAttribute("data-still", !animate);
      element.style.setProperty("--dh-seg-left", picked.offsetLeft + "px");
      element.style.setProperty("--dh-seg-width", picked.offsetWidth + "px");
      element.setAttribute("data-ready", "");
    };
    place(!first.current);
    first.current = false;
    const watcher = new ResizeObserver(() => place(false));
    watcher.observe(element);
    return () => watcher.disconnect();
  }, [value]);

  return (
    <div className="dh-seg" role="radiogroup" aria-label={label} ref={group}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}
```

### `segmented-control.css` (Dark Mode `#0A0A0A` & `#B6F500` Edition)
```css
.dh-seg {
  position: relative;
  display: inline-flex;
  padding: 0.22em;
  border-radius: 0.75em;
  background: var(--dh-well, #141414);
  box-shadow: inset 0 0 0 1px var(--dh-edge, #262626);
  font-size: 1em;
}
.dh-seg button {
  position: relative;
  z-index: 1;
  height: 2em;
  padding: 0 0.9em;
  border: 0;
  border-radius: 0.52em;
  background: transparent;
  color: var(--dh-muted, #9e9e9e);
  font: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: color 200ms cubic-bezier(0.23, 1, 0.32, 1);
}
.dh-seg button[aria-checked="true"] {
  color: var(--dh-fg, #f7f7f7);
}
.dh-seg::before,
.dh-seg:not([data-ready]) button[aria-checked="true"] {
  background: var(--dh-raised, #212121);
  box-shadow:
    0 0 0 0.5px rgba(182, 245, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.08),
    0 1px 2px rgb(0 0 0 / 0.4);
}
.dh-seg[data-ready]::before {
  content: "";
  position: absolute;
  top: 0.22em;
  bottom: 0.22em;
  left: 0;
  width: var(--dh-seg-width);
  border-radius: 0.52em;
  transform: translateX(var(--dh-seg-left));
  transition:
    transform 380ms cubic-bezier(0.3, 1.25, 0.4, 1),
    width 380ms cubic-bezier(0.3, 1.25, 0.4, 1);
}
.dh-seg[data-still]::before {
  transition: none;
}
.dh-seg button:focus-visible {
  outline: 2px solid var(--dh-accent, #B6F500);
  outline-offset: 1px;
}
@media (prefers-reduced-motion: reduce) {
  .dh-seg::before { transition: none; }
}
```

---

## 10. LeadsRun Dashboard Feed & Card Tokens (Extracted from LeadsRun Design MD)

> **Source:** LeadsRun Design System
> **What We Take:** Compact dashboard typography ratios for high-density Reddit/HN lead feeds, extended section spacing tokens (`--spacing-5`, `--spacing-10`, `--spacing-24`), smooth card corner radii (`0.75rem` & `1rem`), and the signature LeadsRun 1px ring + top-inset highlight card shadow.

### Dense Dashboard Typography Tokens (For Lead Cards & Tables)
| Scale | Value | Pixel Equivalent | Token Variable | Dashboard Usage |
|-------|-------|------------------|----------------|-----------------|
| `xs` | `0.625rem` | `10px` | `--lr-font-xs` | Platform tags (`REDDIT`, `HACKER NEWS`), timestamp badges |
| `sm` | `0.813rem` | `13px` | `--lr-font-sm` | Compact table rows, metadata, subreddit names (`r/SaaS`) |
| `base` | `1.063rem` | `17px` | `--lr-font-base` | Reddit thread title & primary post body snippet |
| `lg` | `1.25rem` | `20px` | `--lr-font-lg` | Card header / Modal title |
| `xl` | `1.625rem` | `26px` | `--lr-font-xl` | Dashboard module header |
| `2xl` | `1.875rem` | `30px` | `--lr-font-2xl` | Metric KPI counter value |

- **Additional Font Weight:** `--font-weight-w440: 440` (used for long Reddit post excerpts so body copy stays crisp on `#0A0A0A` dark backgrounds without halation).

### Extended Layout Spacing Tokens
| Scale | Value | Pixels | Token Variable | Usage |
|-------|-------|--------|----------------|-------|
| `5` | `1.25rem` | `20px` | `--spacing-5` | Internal padding for Lead & Citation Cards |
| `10` | `2.5rem` | `40px` | `--spacing-10` | Dashboard section gap |
| `24` | `6rem` | `96px` | `--spacing-24` | Landing page vertical section padding |

### LeadsRun Card Radius & Signature Dark Card Shadow
- **Card Radius (`--radius-card-md`):** `0.75rem` (`12px`) for compact feed rows
- **Feature Card Radius (`--radius-card-lg`):** `1rem` (`16px`) for main Opportunity Cards & AI Visibility Widgets
- **LeadsRun Tactile Card Shadow (`--shadow-lr-card`):**
  ```css
  box-shadow:
    rgba(0, 0, 0, 0.35) 0px 0px 0px 1px,
    rgba(255, 255, 255, 0.07) 0px 0px 0px 1px inset,
    rgba(0, 0, 0, 0.25) 0px 2px 6px 0px,
    rgba(255, 255, 255, 0.08) 0px 1px 2px 0px inset;
  ```
  *(On hover over a high-intent lead card, the inner ring transitions to `rgba(182, 245, 0, 0.28)` `#B6F500` subtle lime glow).*


---

## 11. Active Design Guardrails (`impeccable: quieter + distill` & `web-design-guidelines`)

All UI surfaces in this project strictly enforce our installed design skills (`.agents/skills/impeccable` and `.agents/skills/web-design-guidelines`):

1. **10% Acid Lime Rule (`quieter`):**
   - `#0A0A0A` and dark neutral surfaces (`#0f0f0f`, `#141414`, `#262626`) do 90% of the visual work.
   - `#B6F500` Acid Lime is reserved **only** for the primary action (`RimButton`), active selection indicators, high-priority intent scores (`85%+`), and the subtle WebGL hero/footer shaders (`DitherField` & `Eclipse`). Never flood entire card backgrounds with neon green.
2. **Strip to Essence (`distill`):**
   - **Never nest cards inside cards.** Use hairline `1px solid #262626` borders, whitespace, and alignment instead of box-in-box clutter.
   - **One primary action per view/card:** e.g., on the Landing Hero, only the `[ Website URL Input + Run Free Audit RimButton ]`; on a Citation Card, `[ Generate Stealth Reply ]` is primary and all secondary actions recede into ghost pills.
3. **Vercel Web Interface Guidelines Compliance (`web-design-guidelines`):**
   - Tabular numerals (`font-variant-numeric: tabular-nums`) on all scores, ranks, percentages, and pricing figures (`Geist Mono Variable`).
   - Full keyboard focus rings (`outline: 2px solid #B6F500; outline-offset: 2px`), `prefers-reduced-motion: reduce` support on all WebGL canvases and transitions, and crisp `aria-label` / `aria-checked` semantics.
