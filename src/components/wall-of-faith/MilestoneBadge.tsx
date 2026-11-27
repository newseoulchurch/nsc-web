export default function MilestoneBadge({ text }: { text: string }) {
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#d9c9b0] bg-[#fffaf4] px-2.5 py-0.5 text-left text-xs font-semibold uppercase tracking-[1.5px] text-[#7a6548]">
      <svg aria-hidden viewBox="0 0 12 12" className="h-2.5 w-2.5 shrink-0 fill-current">
        <path d="M6 0c.5 3.2 2.8 5.5 6 6-3.2.5-5.5 2.8-6 6-.5-3.2-2.8-5.5-6-6 3.2-.5 5.5-2.8 6-6z" />
      </svg>
      <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
    </span>
  );
}
