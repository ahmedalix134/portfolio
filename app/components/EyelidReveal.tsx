"use client";

import { useEffect, useRef, useState } from "react";

/** Opens its content like an eye the first time it scrolls into view. */
export default function EyelidReveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"static" | "closed" | "open">("static");

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (element.getBoundingClientRect().top < window.innerHeight) return;
    setState("closed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setState("open");
        observer.disconnect();
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="lid" data-state={state}>
      <div className="lid-inner">{children}</div>
    </div>
  );
}
