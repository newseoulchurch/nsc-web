import { detailParts, nodeText, type WofEvent } from "@/lib/wall-of-faith/model";
import EventPhoto from "../EventPhoto";
import MilestoneBadge from "../MilestoneBadge";
import SpineDetail from "./SpineDetail";

type Props = { event: WofEvent; side: "left" | "right"; open: boolean; onToggle: () => void };

// The column the spine runs through: 64px on phones, 104px from sm.
const SLOT = "relative z-10 sm:order-2 flex h-16 w-16 sm:h-[104px] sm:w-[104px] items-center justify-center";

export default function SpineNode({ event, side, open, onToggle }: Props) {
  const text = nodeText(event);
  const parts = detailParts(event);
  const detailId = `wof-detail-${event.id}`;

  const heading = (
    <div className={`min-w-0 [overflow-wrap:anywhere] ${side === "left" ? "sm:text-right" : "sm:text-left"}`}>
      <p className="text-xs uppercase tracking-[1.5px] text-[#7a6548]">{event.dateLabel}</p>
      <h3 className="mt-0.5 text-lg sm:text-xl font-bold text-[#3d2f1e] leading-tight [text-wrap:balance]">{event.title}</h3>
      {event.milestone && (
        <div className="mt-1.5">
          <MilestoneBadge text={event.milestone} />
        </div>
      )}
    </div>
  );
  const body = text && (
    <p className="min-w-0 [overflow-wrap:anywhere] text-sm sm:text-[15px] text-[#5e4a36] leading-relaxed [text-wrap:pretty]">{text.text}</p>
  );

  // A photo is the circle. Without one the spine gets a small bead, so a missing photo reads as a
  // quieter moment on the line rather than as a hole.
  const face = event.imageUrl ? (
    <span className="relative block h-full w-full rounded-full border-2 border-[#d9c9b0] bg-white p-1 transition-[border-color] duration-200 group-hover:border-[#8b7355]">
      <span className="relative block h-full w-full overflow-hidden rounded-full">
        <EventPhoto event={{ ...event, imageUrl: event.imageUrl }} rounded="full" sizes="104px" />
      </span>
    </span>
  ) : (
    <span className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#d9c9b0] bg-white transition-[border-color] duration-200 group-hover:border-[#8b7355]">
      {!parts && <span className="h-2.5 w-2.5 rounded-full bg-[#c9b594]" />}
    </span>
  );
  // The plus says "there is more here"; it turns into a close mark while the row is open.
  const plus = parts && (
    <span
      aria-hidden
      className={
        event.imageUrl
          ? "absolute bottom-0 right-0 sm:bottom-1 sm:right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#d9c9b0] bg-white text-[#7a6548]"
          : "absolute inset-0 flex items-center justify-center text-[#7a6548]"
      }
    >
      <svg viewBox="0 0 12 12" className={`h-3 w-3 transition-transform duration-200 ease-out motion-reduce:transition-none ${open ? "rotate-45" : ""}`}>
        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      </svg>
    </span>
  );

  return (
    <div>
      {/* Phones: circle at left, heading and text to its right.
          sm+: heading | circle | text, sides alternating per event. */}
      <div className="grid grid-cols-[64px_minmax(0,1fr)] sm:grid-cols-[minmax(0,1fr)_104px_minmax(0,1fr)] items-center gap-x-4 sm:gap-x-8">
        <div className={`hidden sm:block ${side === "left" ? "sm:order-1" : "sm:order-3"}`}>{heading}</div>
        {parts ? (
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={open ? detailId : undefined}
            aria-label={`${event.title}: ${open ? "close" : "open"} details`}
            className={`group ${SLOT} rounded-full transition-transform duration-200 ease-out hover:scale-[1.04] active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8b7355]`}
          >
            {face}
            {plus}
          </button>
        ) : (
          <div aria-hidden className={SLOT}>{face}</div>
        )}
        <div className={`hidden sm:block ${side === "left" ? "sm:order-3" : "sm:order-1"}`}>{body}</div>
        <div className="sm:hidden min-w-0 space-y-1.5">
          {heading}
          {body}
        </div>
      </div>
      {open && parts && <SpineDetail id={detailId} event={event} parts={parts} />}
    </div>
  );
}
