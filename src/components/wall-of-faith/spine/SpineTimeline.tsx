"use client";
import { useEffect, useState } from "react";
import type { WofYearGroup } from "@/lib/wall-of-faith/model";
import SpineYear from "./SpineYear";

export default function SpineTimeline({ groups }: { groups: WofYearGroup[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeYear, setActiveYear] = useState<number | null>(groups[0]?.year ?? null);
  const toggle = (id: string) => setOpenId((cur) => (cur === id ? null : id));

  // The year whose section crosses the upper part of the screen is the one being read.
  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-wof-year]")];
    if (!sections.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) if (en.isIntersecting) setActiveYear(Number((en.target as HTMLElement).dataset.wofYear));
      },
      { rootMargin: "-30% 0px -65% 0px" },
    );
    sections.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [groups]);

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, year: number) => {
    const target = document.getElementById(`year-${year}`);
    if (!target) return;
    e.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#year-${year}`);
  };

  return (
    <div className="relative mx-auto max-w-5xl pb-[64px] sm:pb-[97px] selection:bg-[#eadcc6] selection:text-[#3d2f1e]">
      {groups.length > 1 && (
        // A white band that fades out below the links, so the timeline scrolls under them cleanly.
        <nav
          aria-label="Jump to a year"
          className="sticky top-0 z-20 flex justify-center pt-3 pb-5 pointer-events-none bg-[linear-gradient(to_bottom,#fff_0,#fff_70%,rgba(255,255,255,0)_100%)]"
        >
          <ul className="pointer-events-auto flex gap-1 rounded-full border border-[#e3d6c1] bg-white p-1">
            {groups.map((g) => {
              const active = g.year === activeYear;
              return (
                <li key={g.year}>
                  <a
                    href={`#year-${g.year}`}
                    onClick={(e) => jump(e, g.year)}
                    aria-current={active ? "true" : undefined}
                    className={`block rounded-full px-3 sm:px-4 py-2 text-sm font-bold tabular-nums transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b7355] ${
                      active ? "bg-[#3d2f1e] text-white" : "text-[#7a6548] hover:bg-[#f6efe4]"
                    }`}
                  >
                    {g.year}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
      <div className="relative pt-4">
        {/* The spine: through the circle centres on phones (left), centred from sm. It ends in a bead. */}
        <div aria-hidden className="absolute top-0 bottom-0 left-[32px] sm:left-1/2 w-px bg-[#d9c9b0]" />
        {groups.map((g) => (
          <SpineYear key={g.year} group={g} openId={openId} onToggle={toggle} />
        ))}
        <div aria-hidden className="relative mt-10 flex sm:justify-center">
          <span className="ml-[27px] sm:ml-0 h-2.5 w-2.5 rounded-full bg-[#c9b594]" />
        </div>
      </div>
    </div>
  );
}
