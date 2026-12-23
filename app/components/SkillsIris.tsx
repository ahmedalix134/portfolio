"use client";

import { useEffect, useRef, useState } from "react";
import { skills } from "../content";

const TAU = Math.PI * 2;
/** Petals in the engraved rosette, one pattern per skill group. */
const PETALS = [9, 7, 5, 12, 8, 6, 10];

/**
 * An engraved iris beside the skill list. Each group cuts its own pattern into
 * it, and each skill is a bead on the rim that the pupil turns to look at.
 */
export default function SkillsIris() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const groupRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [active, setActive] = useState(0);
  const view = useRef({ group: 0, skill: -1 });
  const redraw = useRef<() => void>(() => {});

  const show = (group: number, skill = -1) => {
    view.current = { group, skill };
    setActive(group);
    redraw.current();
  };

  // The group nearest the middle of the screen is the one in focus.
  useEffect(() => {
    let last = 0;
    const update = () => {
      const middle = window.innerHeight * 0.5;
      let best = 0;
      let distance = Infinity;
      groupRefs.current.forEach((element, i) => {
        if (!element) return;
        const box = element.getBoundingClientRect();
        const d = Math.abs(box.top + box.height / 2 - middle);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      if (best === last) return;
      last = best;
      view.current = { group: best, skill: -1 };
      setActive(best);
      redraw.current();
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let size = 0;
    let petals = PETALS[view.current.group];
    let bloom = still ? 1 : 0;
    let pupil = 0.3;
    let beads = skills[view.current.group].items.length;
    let frame = 0;
    let previous = 0;
    let time = 0;
    const look = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };

    const ring = (
      radius: number,
      amp: number,
      n: number,
      strands: number,
      turn: number,
      cx: number,
      cy: number,
    ) => {
      ctx.beginPath();
      for (let k = 0; k < strands; k++) {
        const phase = (k / strands) * TAU + turn;
        for (let i = 0; i <= 240; i++) {
          const a = (i / 240) * TAU;
          const r = radius + amp * Math.sin(a * n + phase);
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    const draw = () => {
      const R = size * 0.42;
      const c = size / 2;
      const { skill } = view.current;
      ctx.clearRect(0, 0, size, size);
      ctx.lineWidth = Math.max(0.8, size / 620);

      // Rim
      ctx.strokeStyle = "#0a1f19";
      ctx.beginPath();
      ctx.arc(c, c, R * 1.02, 0, TAU);
      ctx.stroke();
      ring(R * 0.965, R * 0.03, 60, 2, time * 0.3, c, c);

      // Iris: the inner bands follow the pupil, which gives it depth
      const lx = look.x * R * 0.16;
      const ly = look.y * R * 0.16;
      ring(R * 0.72, R * 0.2 * bloom, petals, 10, time * 0.22, c + lx * 0.35, c + ly * 0.35);
      ctx.strokeStyle = "#a96206";
      ring(R * 0.46, R * 0.13 * bloom, petals + 3, 8, -time * 0.3, c + lx * 0.7, c + ly * 0.7);

      ctx.fillStyle = "#0a1f19";
      ctx.beginPath();
      ctx.arc(c + lx, c + ly, R * pupil, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#dbf2e0";
      ctx.beginPath();
      ctx.ellipse(c + lx - R * 0.1, c + ly - R * 0.12, R * 0.055, R * 0.04, -0.6, 0, TAU);
      ctx.fill();

      for (let i = 0; i < beads; i++) {
        const a = (i / beads) * TAU - Math.PI / 2;
        const lit = i === skill;
        const x = c + Math.cos(a) * R * 1.09;
        const y = c + Math.sin(a) * R * 1.09;
        ctx.beginPath();
        ctx.arc(x, y, size * (lit ? 0.021 : 0.011) * bloom, 0, TAU);
        ctx.fillStyle = lit ? "#ffae38" : "#0a1f19";
        ctx.fill();
        if (lit) {
          ctx.strokeStyle = "#0a1f19";
          ctx.stroke();
        }
      }
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.max(0, Math.min(now - previous, 60));
      previous = now;
      time += dt / 1000;
      const ease = (ms: number) => 1 - Math.exp(-dt / ms);
      const { group, skill } = view.current;

      // Contract, swap the pattern while it is flat, then open again.
      const swapping = petals !== PETALS[group];
      bloom += ((swapping ? 0 : 1) - bloom) * ease(swapping ? 70 : 240);
      if (swapping && bloom < 0.06) {
        petals = PETALS[group];
        beads = skills[group].items.length;
      }
      pupil += ((swapping ? 0.42 : skill >= 0 ? 0.25 : 0.3) - pupil) * ease(160);

      let tx = pointer.x;
      let ty = pointer.y;
      if (skill >= 0) {
        const a = (skill / beads) * TAU - Math.PI / 2;
        tx = Math.cos(a);
        ty = Math.sin(a);
      }
      look.x += (tx - look.x) * ease(120);
      look.y += (ty - look.y) * ease(120);
      draw();
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = canvas.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    };
    redraw.current = () => {
      if (!still) return;
      petals = PETALS[view.current.group];
      beads = skills[view.current.group].items.length;
      draw();
    };

    const onMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = event.clientX - box.left - box.width / 2;
      const y = event.clientY - box.top - box.height / 2;
      const length = Math.max(Math.hypot(x, y), box.width / 2);
      pointer.x = x / length;
      pointer.y = y / length;
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting || still) return;
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    });
    visibility.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="skills">
      <div className="skills-eye">
        <canvas ref={canvasRef} aria-hidden="true" />
      </div>
      <ul className="skill-groups">
        {skills.map(({ group, items }, i) => (
          <li
            key={group}
            ref={(element) => {
              groupRefs.current[i] = element;
            }}
            data-active={active === i}
            onPointerEnter={() => show(i)}
          >
            <h3>{group}</h3>
            <ul>
              {items.map((item, j) => (
                <li
                  key={item}
                  onPointerEnter={() => show(i, j)}
                  onPointerLeave={() => show(i)}
                >
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
