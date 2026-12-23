"use client";

import { useRef } from "react";
import { education } from "../content";

/** One closed guilloche line, drawn the way banknote rosettes are. */
function guilloche(radius: number, amp: number, petals: number, turns: number) {
  const steps = 420;
  let path = "";
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 * turns;
    const r = radius + amp * Math.sin((a * petals) / turns);
    path += `${i ? "L" : "M"}${(100 + Math.cos(a) * r).toFixed(1)} ${(100 + Math.sin(a) * r).toFixed(1)}`;
  }
  return path;
}

const rosette = [
  guilloche(74, 20, 41, 5),
  guilloche(50, 14, 29, 4),
  guilloche(88, 7, 67, 3),
];

function Rosette({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      {rosette.map((d) => (
        <path key={d.slice(0, 24)} d={d} pathLength={1} />
      ))}
    </svg>
  );
}

/** The degree, engraved like a banknote. Its gold ink shows where the light falls. */
export default function DegreeNote() {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = (event: React.PointerEvent) => {
    const note = ref.current;
    if (!note || event.pointerType === "touch") return;
    const box = note.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    note.style.setProperty("--x", `${x * 100}%`);
    note.style.setProperty("--y", `${y * 100}%`);
    note.style.setProperty("--tilt-x", `${(0.5 - y) * 7}deg`);
    note.style.setProperty("--tilt-y", `${(x - 0.5) * 9}deg`);
  };
  const onLeave = () => {
    const note = ref.current;
    if (!note) return;
    note.style.setProperty("--tilt-x", "0deg");
    note.style.setProperty("--tilt-y", "0deg");
  };

  return (
    <div className="note-stage" onPointerMove={onMove} onPointerLeave={onLeave}>
      <div className="note" ref={ref}>
        <div className="note-seal">
          <Rosette className="rosette" />
          <Rosette className="rosette rosette-gold" />
          <span>2023</span>
        </div>
        <div className="note-text">
          <h3>{education.degree}</h3>
          <p>{education.school}</p>
          <p>{education.detail}</p>
        </div>
      </div>
    </div>
  );
}
