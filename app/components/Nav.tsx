"use client";

import { useEffect, useState } from "react";
import { profile } from "../content";

const links = [
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
  { label: "Skills", href: "#skills" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
  { label: "Resume", href: profile.resume },
];

/**
 * In the hero these links are the eyebrows of the face: Eyes.tsx sets them along
 * each brow. After the first scroll they dock into a bar that marks the section.
 */
export default function Nav() {
  const [docked, setDocked] = useState(false);
  const [current, setCurrent] = useState("");

  useEffect(() => {
    const sections = links
      .filter(({ href }) => href.startsWith("#"))
      .map(({ href }) => document.querySelector<HTMLElement>(href))
      .filter((section) => section !== null);

    const update = () => {
      setDocked(window.scrollY > 24);
      const line = window.innerHeight * 0.4;
      const atEnd =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      const passed = sections.filter(
        (section) => section.getBoundingClientRect().top <= line,
      );
      const active = atEnd ? sections.at(-1) : passed.at(-1);
      setCurrent(active ? `#${active.id}` : "");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <nav className="nav" data-docked={docked} aria-label="Main">
      <ul>
        {links.map(({ label, href }) => (
          <li key={label} data-brow>
            <a
              href={href}
              aria-current={current === href ? "location" : undefined}
              {...(href.endsWith(".pdf") && { target: "_blank", rel: "noopener" })}
            >
              {label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
