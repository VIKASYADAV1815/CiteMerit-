"use client";

import "./dither-field.css";
import { useEffect, useRef, type ReactNode } from "react";

const FRAGMENT = `precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_colour;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p = p * 2.04 + vec2(13.7, 7.3);
    a *= 0.5;
  }
  return v;
}

/* Asymmetric "Tedha-Medha" Sculptural Canyon & Drifting Plume Silhouette (Top-Down Rich Dark Orange):
   - Rich woven dark-orange sky across upper 65-72%
   - Deep overhang on far left, notch on left-center, dramatic low dip off-center right, high billowing plume far right */
float organicEdge(float x, float t) {
  float leftDip   = -0.13 * exp(-pow((x - 0.14) * 4.2, 2.0));
  float midNotch  =  0.11 * exp(-pow((x - 0.35) * 5.0, 2.0));
  float rightDip  = -0.15 * exp(-pow((x - 0.62) * 4.4, 2.0));
  float rightLift =  0.19 * smoothstep(0.68, 1.02, x);
  float drift = 0.025 * sin(x * 7.8 + t * 0.28) + 0.014 * cos(x * 13.5 - t * 0.21);
  return 0.27 + leftDip + midNotch + rightDip + rightLift + drift;
}

void main() {
  /* Crisp fine square pixel grid across 100% of the canvas */
  float cellSize = max(4.5, floor(u_size.y / 148.0));
  vec2 gridPos = gl_FragCoord.xy / cellSize;
  vec2 cell = floor(gridPos);
  vec2 local = fract(gridPos) - 0.5;
  vec2 uv = (cell * cellSize + cellSize * 0.5) / u_size;
  float aspect = u_size.x / max(u_size.y, 1.0);
  float t = u_time;

  /* 2D Domain-warped fBM curl along the breaking edge for organic, non-uniform sculptural twists */
  vec2 warpCoord = vec2(uv.x * aspect * 1.45, uv.y * 1.8) + vec2(t * 0.04, -t * 0.03);
  float warp = (fbm(warpCoord) - 0.5) * 0.20;
  float fineCurl = (fbm(warpCoord * 2.2 - vec2(t * 0.05, 0.0)) - 0.5) * 0.09;

  float edge = organicEdge(uv.x, t);
  float d = (uv.y - edge) + warp + fineCurl;

  /* Rich dark-orange upper zone breaking smoothly into crisp halftone pixels */
  float density = smoothstep(-0.22, 0.24, d);

  /* Delicate organic sparkle scatter right along the breaking edge */
  float rnd = hash(cell);
  float rnd2 = hash(cell + vec2(31.7, 17.3));
  float breakNoise = (rnd - 0.5) * 0.11 * (1.0 - smoothstep(0.0, 0.45, density));
  float dNoisy = clamp(density + breakNoise, 0.0, 1.0);

  float speckle = mix(step(rnd2, smoothstep(0.0, 0.36, dNoisy)), 1.0, smoothstep(0.28, 0.48, dNoisy));

  /* Smooth continuous square half-size per cell */
  float sqHalf = smoothstep(0.02, 0.95, dNoisy) * 0.46;
  float dist = max(abs(local.x), abs(local.y));
  float dotMask = (1.0 - smoothstep(sqHalf - 0.04, sqHalf + 0.04, dist)) * speckle;

  /* Subtle woven micro-box texture across the entire upper orange sky */
  float cellRim = smoothstep(0.36, 0.49, dist);
  float cellWeave = (mod(cell.x + cell.y, 2.0) - 0.5) * 0.024;

  /* Studio lighting gradient: warm sunlit focal bloom behind the headline + richer deeper burnt-orange corners */
  vec2 lightVec = (uv - vec2(0.5, 0.62)) * vec2(aspect * 0.55, 1.0);
  float focalLight = exp(-dot(lightVec, lightVec) * 2.2);

  vec3 cornerDeep = vec3(0.79, 0.25, 0.07);
  vec3 midWarm    = vec3(0.91, 0.36, 0.13);
  vec3 centerGlow = vec3(0.96, 0.46, 0.19);
  vec3 waveGlow   = vec3(0.97, 0.52, 0.26);

  vec3 dotCol = mix(waveGlow, midWarm, smoothstep(0.10, 0.55, dNoisy));
  dotCol = mix(cornerDeep, dotCol, smoothstep(0.0, 0.85, focalLight * 0.8 + (1.0 - uv.y) * 0.35));
  dotCol = mix(dotCol, centerGlow, focalLight * 0.42);
  dotCol *= (1.0 - cellRim * 0.08 + cellWeave);

  float skyFill = smoothstep(0.50, 0.92, density);
  float alpha = clamp(max(dotMask * smoothstep(0.01, 0.20, dNoisy), skyFill), 0.0, 1.0);

  vec3 gridLineCol = dotCol * vec3(0.89, 0.83, 0.79);
  vec3 outCol = mix(gridLineCol, dotCol, dotMask);

  gl_FragColor = vec4(outCol * alpha, alpha);
}`;

export function DitherField({
  children,
  bare = false,
}: {
  children: ReactNode;
  bare?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const isMobile =
      matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      preserveDrawingBuffer: isMobile,
      powerPreference: "high-performance",
    });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const part = gl.createShader(type);
      if (!part) return null;
      gl.shaderSource(part, source);
      gl.compileShader(part);
      return part;
    };

    const program = gl.createProgram();
    if (!program) return;
    const vs = compile(
      gl.VERTEX_SHADER,
      "attribute vec2 corner; void main() { gl_Position = vec4(corner, 0.0, 1.0); }"
    );
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    if (!vs || !fs) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const sizeLoc = gl.getUniformLocation(program, "u_size");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const toneLoc = gl.getUniformLocation(program, "u_colour");

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let seen = true;
    let lastClientW = 0;
    let lastClientH = 0;
    let lastDrawTime = 0;
    // Gentle 30fps cadence on mobile touch devices keeps the GPU free for butter-smooth native scroll
    const minFrameMs = isMobile ? 33 : 0;

    // Cache computed color outside the 60fps rAF loop (calling getComputedStyle per frame causes scroll jank on mobile)
    const readTone = (): number[] => {
      const css = getComputedStyle(canvas).color;
      const matches = css.match(/[\d.]+/g);
      const parts = matches ? matches.slice(0, 3).map(Number) : [232, 93, 38];
      return css.startsWith("color(") ? parts : parts.map((part) => part / 255);
    };
    let cachedTone = readTone();

    const renderFrame = (now: number) => {
      if (canvas.width === 0 || canvas.height === 0) return;
      lastDrawTime = now;
      gl.uniform3fv(toneLoc, cachedTone);
      gl.uniform2f(sizeLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, still ? 8 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const draw = (now: number) => {
      frame = 0;
      if (minFrameMs === 0 || now - lastDrawTime >= minFrameMs) {
        renderFrame(now);
      }
      if (seen && !still) frame = requestAnimationFrame(draw);
    };

    const start = () => {
      if (!frame && seen) frame = requestAnimationFrame(draw);
    };

    const syncSize = () => {
      const cw = canvas.clientWidth;
      const ch = canvas.clientHeight;
      if (cw === 0 || ch === 0) return;

      // On mobile touch browsers, scrolling collapses/expands the URL bar causing small height-only shifts.
      // Ignoring height-only address-bar jitter prevents WebGL buffer reallocation & micro-second white flashes.
      if (
        isMobile &&
        lastClientW > 0 &&
        cw === lastClientW &&
        Math.abs(ch - lastClientH) < 160
      ) {
        return;
      }

      lastClientW = cw;
      lastClientH = ch;

      // Mobile halftone cells are >=4.5px wide so DPR 1 looks visually crisp while cutting GPU load by 75% for silky scrolling.
      const maxDpr = isMobile || window.innerWidth < 768 ? 1 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.round(cw * dpr);
      const nextH = Math.round(ch * dpr);

      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
        gl.viewport(0, 0, nextW, nextH);
        cachedTone = readTone();
        // Paint synchronously in the exact same tick so resizing NEVER leaves the WebGL buffer blank for 1 frame.
        renderFrame(performance.now());
      }
      start();
    };

    const sized = new ResizeObserver(syncSize);
    const watched = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      if (seen) start();
      else if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    });
    syncSize();
    sized.observe(canvas);
    watched.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
      if (buf) gl.deleteBuffer(buf);
    };
  }, []);

  if (bare) {
    return (
      <div className="relative min-h-dvh w-full overflow-hidden bg-[#ededed]">
        <canvas ref={ref} className="dh-dither-art" aria-hidden="true" />
        <div className="relative z-10 min-h-dvh w-full">{children}</div>
      </div>
    );
  }

  return (
    <section className="dh-dither">
      <canvas ref={ref} className="dh-dither-art" aria-hidden="true" />
      <div className="dh-dither-content">{children}</div>
    </section>
  );
}
