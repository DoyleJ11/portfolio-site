import { useEffect, useState, type ReactNode } from "react";
import "./pulse-case-study.css";

const sections = [
  { id: "tldr", label: "TL;DR" },
  { id: "problem", label: "Problem" },
  { id: "solution", label: "Solution" },
  { id: "engineering", label: "Engineering" },
  { id: "results", label: "Results" },
  { id: "learnings", label: "Learnings" },
] as const;

type SectionId = typeof sections[number]["id"];

export function useActiveSection() {
  const [active, setActive] = useState<SectionId>("tldr");

  useEffect(() => {
    let frame: number | null = null;
    function update() {
      frame = null;
      let current: SectionId = "tldr";
      const threshold = Math.min(220, window.innerHeight * 0.3);
      for (const section of sections) {
        const element = document.getElementById(section.id);
        if (element && element.getBoundingClientRect().top <= threshold) current = section.id;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
        current = "learnings";
      }
      setActive(current);
    }
    function schedule() {
      if (frame === null) frame = window.requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame !== null) window.cancelAnimationFrame(frame);
    };
  }, []);

  return active;
}

function SectionLinks({ active }: { active: SectionId }) {
  return (
    <ol className="pulse-section-links">
      {sections.map((section, index) => (
        <li key={section.id}>
          <a
            href={`#${section.id}`}
            aria-current={active === section.id ? "location" : undefined}
            onClick={(event) => event.currentTarget.closest("details")?.removeAttribute("open")}
          >
            <span aria-hidden="true">0{index + 1}</span>{section.label}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function CaseStudyNavigation({ active, title, caption, repository }: {
  active: SectionId;
  title: string;
  caption: ReactNode;
  repository: string;
}) {
  return (
    <>
      <aside className="pulse-sidebar">
        <div className="pulse-sidebar-inner">
          <p className="pulse-sidebar-title">{title}</p>
          <p className="pulse-sidebar-caption">{caption}</p>
          <nav aria-label="Case study sections"><SectionLinks active={active} /></nav>
          <a className="text-link pulse-sidebar-code" href={repository}>Explore the repo <span aria-hidden="true">↗</span></a>
        </div>
      </aside>
      <details className="pulse-mobile-menu">
        <summary><span>On this page</span><span>{sections.find((section) => section.id === active)?.label} <span aria-hidden="true">⌄</span></span></summary>
        <nav aria-label="Case study sections on mobile"><SectionLinks active={active} /></nav>
      </details>
    </>
  );
}

export function CaseStudySection({ id, title, children }: {
  id: SectionId;
  title: string;
  children: ReactNode;
}) {
  const index = sections.findIndex((section) => section.id === id);
  return (
    <section className="pulse-section" id={id} aria-labelledby={`${id}-heading`} tabIndex={-1}>
      <p className="pulse-eyebrow"><span>0{index + 1}</span> {sections[index].label}</p>
      <h2 id={`${id}-heading`}>{title}</h2>
      {children}
    </section>
  );
}
