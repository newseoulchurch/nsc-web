"use client"

import type { BulletinItem } from "@/types/bulletin"
import { ALT_TEXT_MAX, itemStatus } from "./visibility"

type VisibilityPatch = Partial<Pick<BulletinItem, "hidden" | "show_from" | "hide_after" | "alt_text">>

type Props = {
  item: BulletinItem
  onChange: (patch: VisibilityPatch) => void
}

const inputClass =
  "bg-gray-800 text-gray-100 text-xs rounded px-2 py-1 border border-gray-700 focus:outline-none focus:border-gray-500"
const labelClass = "text-gray-500 text-[10px] uppercase tracking-widest"

function DateField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: string | null
  min?: string
  max?: string
  onChange: (value: string | null) => void
}) {
  return (
    <label className="flex items-center gap-1.5">
      <span className={labelClass}>{label}</span>
      <input
        type="date"
        value={value ?? ""}
        min={min}
        max={max}
        onChange={(e) => onChange(e.target.value || null)}
        className={`${inputClass} [color-scheme:dark]`}
      />
      {value && (
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()} date`}
          onClick={() => onChange(null)}
          className="text-gray-400 hover:text-white text-sm leading-none px-1"
        >
          ×
        </button>
      )}
    </label>
  )
}

export default function BulletinVisibilityBar({ item, onChange }: Props) {
  const status = itemStatus(item)
  const shown = !item.hidden
  const noun = item.type === "image" ? "poster" : "note"

  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-4 py-2 bg-gray-900 border-b border-gray-700">
      <button
        type="button"
        role="switch"
        aria-checked={shown}
        onClick={() => onChange({ hidden: shown })}
        className="flex items-center gap-2 text-xs font-semibold text-gray-100"
      >
        <span
          className={`relative inline-block w-9 h-5 rounded-full transition-colors ${shown ? "bg-green-600" : "bg-gray-600"}`}
          aria-hidden="true"
        >
          <span
            className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${shown ? "translate-x-4" : ""}`}
          />
        </span>
        {shown ? `Showing this ${noun}` : `This ${noun} is hidden`}
      </button>

      <DateField
        label="Show from"
        value={item.show_from}
        max={item.hide_after ?? undefined}
        onChange={(show_from) => onChange({ show_from })}
      />
      <DateField
        label="Hide after"
        value={item.hide_after}
        min={item.show_from ?? undefined}
        onChange={(hide_after) => onChange({ hide_after })}
      />

      {!status.live && status.reason !== "hidden" && (
        <span className="text-amber-400 text-[11px]">{status.label}: visitors don&apos;t see it today</span>
      )}

      {item.type === "image" && (
        <label className="flex items-center gap-1.5 flex-1 min-w-[260px]">
          <span className={labelClass}>Description</span>
          <input
            type="text"
            value={item.alt_text ?? ""}
            maxLength={ALT_TEXT_MAX}
            placeholder="e.g. Christmas service, Dec 24, 7pm — for screen readers"
            onChange={(e) => onChange({ alt_text: e.target.value || null })}
            className={`${inputClass} flex-1`}
          />
        </label>
      )}
    </div>
  )
}
