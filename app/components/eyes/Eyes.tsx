"use client";

import { useEffect, useRef } from "react";
import { fragmentShader, vertexShader } from "./shader";

const UNIFORMS = [
  "uRes",
  "uCenter",
  "uUnit",
  "uLine",
  "uTime",
  "uOpen",
  "uGaze",
  "uPupil",
  "uBrow",
  "uStacked",
  "uTilt",
  "uDawn",
  "uFadeX",
] as const;

const SLEEP_AFTER_MS = 14000;

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexShader],
    [gl.FRAGMENT_SHADER, fragmentShader],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      return null;
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const k = clamp01(x);
  return k * k * k * (k * (k * 6 - 15) + 10);
};

/** The opening: the head rises out of the dark, then the words are engraved. */
const INTRO = { words: 3000, end: 3700, bowed: 0.78 };

/** Lets the hero text and the brow links appear; "now" shows them without motion. */
function revealText(how: "play" | "now") {
  const root = document.documentElement;
  if (!root.dataset.awake) root.dataset.awake = how;
}

/** How closed a blink is (0 to 1), `t` ms after it started. */
function blinkAmount(t: number) {
  if (t < 0 || t > 330) return 0;
  if (t < 90) return t / 90;
  if (t < 130) return 1;
  const k = (t - 130) / 200;
  return (1 - k) * (1 - k);
}

/** Height of the brow above the eye. Kept in step with browLine in shader.ts. */
function browLine(x: number) {
  const d = x - 0.25;
  return 1.1 - (d < 0 ? 0.09 : 0.15) * d * d;
}

/** When the hero text stacks under the face. Kept in step with globals.css. */
const STACKED = "(max-aspect-ratio: 4/5), (max-width: 500px)";

const SEP = 1.64;
/** A brow is heaviest by the nose and thins towards the temple. */
const TAPER = [1.08, 1, 0.84];

type Spot = { homeX: number; homeY: number; x: number; y: number; scale: number };

export default function Eyes() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, alpha: false });
    const program =
      gl?.getExtension("OES_standard_derivatives") && createProgram(gl);
    if (!gl || !program) {
      revealText("now");
      return;
    }

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const u = Object.fromEntries(
      UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)]),
    ) as Record<(typeof UNIFORMS)[number], WebGLUniformLocation | null>;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canHover = window.matchMedia("(hover: hover)").matches;

    const links = Array.from(
      document.querySelectorAll<HTMLElement>("[data-brow]"),
    );
    let spots: Spot[] = [];
    const text = canvas.parentElement?.querySelector<HTMLElement>(".hero-text");
    const stackedQuery = window.matchMedia(STACKED);
    let stacked = false;

    let quality = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let unit = 1;
    let centerX = 0;
    let centerY = 0;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * quality);
      canvas.height = Math.round(height * quality);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // The whole face always shows. On phones it fills the room above the text,
      // from 1.6 units over the eyes to the chin 3.7 units below them.
      stacked = stackedQuery.matches;
      const room = stacked ? (text?.offsetTop ?? height - 285) : height;
      unit = stacked
        ? Math.min(width / 6.3, room / 5.3)
        : Math.min(width / 6.3, height * 0.225);
      centerX = width / 2;
      centerY = stacked ? (room - unit * 5.3) / 2 + unit * 1.6 : height * 0.365;

      gl.uniform2f(u.uRes, canvas.width, canvas.height);
      gl.uniform1f(u.uUnit, unit * quality);
      gl.uniform2f(u.uCenter, centerX * quality, (height - centerY) * quality);
      gl.uniform1f(u.uLine, Math.max(stacked ? 3.2 : 4.6, Math.min(6.4, unit / 38)) * quality);
      gl.uniform1f(u.uFadeX, 3.25);
      gl.uniform1f(u.uStacked, stacked ? 1 : 0);
      measureLinks();
    };

    /** Sizes the words so that each row of three spans exactly one brow. */
    const measureLinks = () => {
      for (const link of links) link.style.transform = "";
      const boxes = links.map((link) => link.getBoundingClientRect());
      const texts = links.map((link, i) => {
        const style = getComputedStyle(link.firstElementChild ?? link);
        return boxes[i].width - parseFloat(style.paddingLeft) * 2;
      });
      // Small faces get longer brows, which keeps the words readable.
      const from = stacked ? -1.3 : -1.02;
      const to = stacked ? 1.35 : 1.3;
      const gap = 0.13;
      spots = new Array(links.length);
      for (const row of [0, 1]) {
        // Listed from the nose outwards.
        const outwards = row === 0 ? [2, 1, 0] : [0, 1, 2];
        const order = outwards.map((n) => row * 3 + n);
        const total = order.reduce((sum, i, n) => sum + texts[i] * TAPER[n], 0);
        const size = ((to - from - gap * 2) * unit) / total;
        const side = row === 0 ? -1 : 1;
        let edge = from;
        order.forEach((i, n) => {
          const scale = size * TAPER[n];
          const span = (texts[i] * scale) / unit;
          const x = edge + span / 2;
          edge += span + gap;
          spots[i] = {
            homeX: boxes[i].left + boxes[i].width / 2,
            homeY: boxes[i].top + boxes[i].height / 2,
            x: side * (SEP + x),
            y: browLine(x),
            scale,
          };
        });
      }
    };

    /** Rests the links on the brows; `docked` slides them into the bar. */
    const placeLinks = (
      gaze: { x: number; y: number },
      raise: { left: number; right: number },
      docked: number,
    ) => {
      const k = 1 - docked;
      links.forEach((link, i) => {
        if (k < 0.001) {
          link.style.transform = "";
          return;
        }
        const spot = spots[i];
        const side = Math.sign(spot.x);
        const local = spot.x * side - SEP;
        const slope = (browLine(local + 0.02) - browLine(local - 0.02)) / 0.04;
        const lift = (spot.x < 0 ? raise.left : raise.right) * 0.1;
        const x = centerX + (spot.x + gaze.x * 0.045) * unit;
        const y = centerY - (spot.y + lift + gaze.y * 0.028) * unit;
        const turn = Math.atan(-slope * side);
        link.style.transform = `translate(${(x - spot.homeX) * k}px, ${(y - spot.homeY) * k}px) rotate(${turn * k}rad) scale(${1 + (spot.scale - 1) * k})`;
      });
    };

    const pose = (tilt: number, dawn: number) => {
      gl.uniform1f(u.uTilt, tilt);
      gl.uniform1f(u.uDawn, dawn);
    };
    const draw = (
      time: number,
      left: number,
      right: number,
      gaze: { x: number; y: number },
      pupil: number,
      brow: { left: number; right: number },
    ) => {
      gl.uniform1f(u.uTime, time / 1000);
      gl.uniform2f(u.uOpen, left, right);
      gl.uniform2f(u.uGaze, gaze.x, gaze.y);
      gl.uniform1f(u.uPupil, pupil);
      gl.uniform2f(u.uBrow, brow.left, brow.right);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    pose(0, 1);
    if (still) {
      revealText("now");
      const drawStill = () => {
        const rest = { x: 0, y: 0 };
        const level = { left: 0, right: 0 };
        placeLinks(rest, level, window.scrollY > 24 ? 1 : 0);
        draw(0, 1, 1, rest, 0.3, level);
      };
      const observer = new ResizeObserver(() => {
        resize();
        drawStill();
      });
      observer.observe(canvas);
      if (text) observer.observe(text);
      window.addEventListener("scroll", drawStill, { passive: true });
      return () => {
        observer.disconnect();
        window.removeEventListener("scroll", drawStill);
      };
    }

    const start = performance.now();
    // The opening plays only at the top of the page, and any input hurries it.
    let intro = window.scrollY > 24 ? INTRO.end : 0;
    let introRate = 1;
    const gaze = { x: 0, y: intro === 0 ? -0.7 : 0 };
    const target = { x: 0, y: 0 };
    let base = 0;
    let pupil = 1;
    let pupilTarget = 0.3;
    const brow = { left: 0, right: 0 };
    const browTarget = { left: 0, right: 0 };
    let docked = window.scrollY > 24 ? 1 : 0;
    let lastInput = start;
    let nextGlance = start + INTRO.end + 2600;
    let nextBlink = start + INTRO.end + 1800;
    let blinkLeft = -1e6;
    let blinkRight = -1e6;
    let frame = 0;
    let previous = start;
    let slowFrames = 0;

    const onMove = (event: PointerEvent) => {
      lastInput = performance.now();
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      const dx = (event.clientX - box.left - centerX) / (width * 0.5);
      const dy = (centerY - (event.clientY - box.top)) / (height * 0.5);
      target.x = Math.max(-1, Math.min(1, dx));
      target.y = Math.max(-1, Math.min(0.9, dy));
      const element = event.target as Element | null;
      // Point at a brow and that brow lifts.
      const onBrow = element?.closest?.("[data-brow]") ? 1 : 0;
      browTarget.left = dx < 0 ? onBrow : 0;
      browTarget.right = dx < 0 ? 0 : onBrow;
      pupilTarget = element?.closest?.("a, button") ? 1 : 0.3;
    };

    // Press an eye and it winks. Press anywhere else in the hero and both blink.
    const onDown = (event: PointerEvent) => {
      const now = performance.now();
      lastInput = now;
      introRate = 5;
      const box = canvas.getBoundingClientRect();
      const y = event.clientY - box.top;
      if (y < 0 || y > height || (event.target as Element).closest("a, button"))
        return;
      const x = (event.clientX - box.left - centerX) / unit;
      const onEye = Math.abs(y - centerY) < unit * 0.6;
      if (!onEye || x < 0) blinkLeft = now;
      if (!onEye || x >= 0) blinkRight = now;
    };
    const onInput = () => {
      introRate = 5;
      lastInput = performance.now();
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(now - previous, 60);

      // Drop resolution rather than frames on weak GPUs.
      if (intro >= INTRO.end && now - previous < 200) {
        slowFrames = now - previous > 26 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
        if (slowFrames > 40 && quality > 0.8) {
          quality = Math.max(0.8, quality * 0.75);
          slowFrames = 0;
          resize();
        }
      }
      previous = now;

      if (intro < INTRO.end) {
        intro += dt * introRate;
        const rise = smooth((intro - 250) / 2650);
        const settle = 0.05 * Math.sin(Math.PI * clamp01((intro - 2550) / 1100));
        pose(INTRO.bowed * (1 - rise) - settle, smooth((intro - 150) / 1900));
        if (intro >= INTRO.end) pose(0, 1);
      }
      const opening = intro < INTRO.words;
      if (!opening) revealText(window.scrollY > 24 ? "now" : "play");
      const idle = now - lastInput;
      const asleep = canHover && idle > SLEEP_AFTER_MS;

      if ((!canHover || idle > 3500) && now > nextGlance) {
        target.x = (Math.random() * 2 - 1) * 0.75;
        target.y = (Math.random() * 2 - 1) * 0.4;
        nextGlance = now + 1400 + Math.random() * 2400;
      }
      if (now > nextBlink) {
        blinkLeft = blinkRight = now;
        nextBlink = now + (Math.random() < 0.18 ? 380 : 2600 + Math.random() * 3600);
      }

      // The eyes stay shut while the head is down, then open in two steps.
      let wake = 1;
      if (intro < 1950) wake = 0;
      else if (intro < 2450) wake = 0.4;
      if (asleep) wake = 0;
      const scrolled = Math.min(1, Math.max(0, window.scrollY / (height * 0.62)));
      const lids = wake * (1 - scrolled) * (1 + Math.min(0, target.y) * 0.16);

      const ease = (ms: number) => 1 - Math.exp(-dt / ms);
      base += (lids - base) * ease(asleep ? 900 : opening ? 210 : 130);
      // Until the head has settled it looks straight ahead, not at the pointer.
      const follow = ease(opening ? 420 : 95);
      gaze.x += ((opening ? 0 : target.x) - gaze.x) * follow;
      gaze.y += ((opening ? (intro < 1900 ? -0.7 : 0) : target.y) - gaze.y) * follow;
      pupil += (pupilTarget - pupil) * ease(240);
      brow.left += (browTarget.left - brow.left) * ease(120);
      brow.right += (browTarget.right - brow.right) * ease(120);
      docked += ((window.scrollY > 24 ? 1 : 0) - docked) * ease(120);
      placeLinks(gaze, brow, docked);

      draw(
        now - start,
        base * (1 - blinkAmount(now - blinkLeft)),
        base * (1 - blinkAmount(now - blinkRight)),
        gaze,
        pupil,
        brow,
      );
    };

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    if (text) sizes.observe(text);
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        previous = performance.now();
        frame = requestAnimationFrame(tick);
      } else {
        // Out of view, for example on a direct link to a section: no opening.
        intro = INTRO.end;
        pose(0, 1);
        revealText("now");
        docked = 1;
        placeLinks(gaze, brow, 1);
      }
    });
    visibility.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("scroll", onInput, { passive: true });
    window.addEventListener("keydown", onInput);

    return () => {
      cancelAnimationFrame(frame);
      for (const link of links) link.style.transform = "";
      sizes.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", onInput);
      window.removeEventListener("keydown", onInput);
    };
  }, []);

  return <canvas ref={canvasRef} className="eyes" aria-hidden="true" />;
}
