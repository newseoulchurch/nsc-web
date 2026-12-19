"use client"

import type { BulletinItem, Mode } from "@/types/bulletin"
import type { ItemStatus } from "./visibility"

type Props = {
  item: BulletinItem
  mode: Mode
  selected?: boolean
  /** Edit mode only: whether visitors see it today, to dim and badge it when they do not. */
  status?: ItemStatus
  /** View mode: accessible name of the poster button. */
  viewLabel?: string
  onToggleHidden?: () => void
  lockAspect: boolean
  onSelect?: () => void
  onDelete?: () => void
  onDragStart?: (e: React.PointerEvent) => void
  onCornerStart?: (e: React.PointerEvent) => void
  onResizeHStart?: (e: React.PointerEvent) => void
  onResizeVStart?: (e: React.PointerEvent) => void
  onRotateStart?: (e: React.PointerEvent) => void
  onViewClick?: (rect: { x: number; y: number; width: number; height: number }) => void
  onDoubleClick?: () => void
  children: React.ReactNode
}

export default function BulletinItemFrame({
  item,
  mode,
  selected = false,
  status,
  viewLabel,
  onToggleHidden,
  lockAspect,
  onSelect,
  onDelete,
  onDragStart,
  onCornerStart,
  onResizeHStart,
  onResizeVStart,
  onRotateStart,
  onViewClick,
  onDoubleClick,
  children,
}: Props) {
  const style: React.CSSProperties = {
    position: "absolute",
    left: item.x,
    top: item.y,
    width: item.width,
    height: item.height,
    zIndex: item.z_index,
    transform: `rotate(${item.rotation}deg)`,
    boxShadow: selected
      ? "0 0 0 1px #fff, 0 0 0 2.5px rgba(0,0,0,0.3), 4px 6px 16px rgba(0,0,0,0.45)"
      : "4px 6px 16px rgba(0,0,0,0.45)",
    borderRadius: 2,
    cursor: mode === "edit" ? "grab" : onViewClick ? "pointer" : "default",
    userSelect: "none",
    touchAction: mode === "edit" ? "none" : "manipulation",
  }
  const offBoard = status && !status.live
  const viewable = mode === "view" && !!onViewClick

  const dot = (extra: React.CSSProperties): React.CSSProperties => ({
    position: "absolute",
    width: 12,
    height: 12,
    borderRadius: "50%",
    background: "#fff",
    boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
    zIndex: 10,
    ...extra,
  })

  function openFrom(el: HTMLElement) {
    const r = el.getBoundingClientRect()
    onViewClick?.({ x: r.x, y: r.y, width: r.width, height: r.height })
  }

  function handlePointerDown(e: React.PointerEvent) {
    if (mode === "edit") {
      onSelect?.()
      onDragStart?.(e)
    }
  }

  return (
    <div
      style={style}
      onPointerDown={handlePointerDown}
      onDoubleClick={mode === "edit" ? onDoubleClick : undefined}
      onClick={viewable ? (e) => openFrom(e.currentTarget) : undefined}
      role={viewable ? "button" : undefined}
      tabIndex={viewable ? 0 : undefined}
      aria-label={viewable ? viewLabel : undefined}
      onKeyDown={viewable ? (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openFrom(e.currentTarget) }
      } : undefined}
      className={viewable ? "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white" : undefined}
    >
      <div style={{ width: "100%", height: "100%", overflow: "hidden", borderRadius: 2, opacity: offBoard ? 0.35 : 1 }}>
        {children}
      </div>

      {/* Hidden / scheduled badge — edit mode only */}
      {offBoard && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, -50%) rotate(${-item.rotation}deg)`,
            background: "rgba(17,17,17,0.85)",
            color: "#fff",
            fontSize: 13,
            fontWeight: 600,
            padding: "4px 10px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            zIndex: 5,
          }}
        >
          {status.label}
        </div>
      )}

      {/* Show/hide toggle — edit mode, on the selected item or any item visitors cannot see */}
      {mode === "edit" && onToggleHidden && (selected || item.hidden) && (
        <button
          type="button"
          aria-label={item.hidden ? "Show this item" : "Hide this item"}
          title={item.hidden ? "Show" : "Hide"}
          style={{
            position: "absolute",
            top: -10,
            left: -10,
            width: 24,
            height: 24,
            borderRadius: "50%",
            background: item.hidden ? "#16a34a" : "#fff",
            color: item.hidden ? "#fff" : "#111",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 10,
            boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
            transform: `rotate(${-item.rotation}deg)`,
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => { e.stopPropagation(); onToggleHidden() }}
          onDoubleClick={(e) => e.stopPropagation()}
        >
          <EyeIcon off={!item.hidden} />
        </button>
      )}

      {/* Push pin — view mode only (edit mode uses the rotate handle in the same spot) */}
      {mode === "view" && (
        <div
          style={{
            position: "absolute",
            top: -10,
            left: "50%",
            transform: "translateX(-50%)",
            width: 14,
            height: 14,
            borderRadius: "50%",
            background: "radial-gradient(circle at 38% 35%, #e8e8e8, #888 55%, #555)",
            boxShadow: "0 2px 5px rgba(0,0,0,0.6), inset 0 1px 1px rgba(255,255,255,0.25)",
            zIndex: 10,
            pointerEvents: "none",
          }}
        />
      )}

      {mode === "edit" && selected && (
        <>
          <button
            type="button"
            aria-label="Delete item"
            style={{
              position: "absolute",
              top: -10,
              right: -10,
              width: 20,
              height: 20,
              borderRadius: "50%",
              background: "#fff",
              color: "#111",
              border: "none",
              fontSize: 13,
              lineHeight: 1,
              paddingTop: 2,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 10,
              boxShadow: "0 1px 4px rgba(0,0,0,0.35)",
              transform: `rotate(${-item.rotation}deg)`,
            }}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete?.() }}
            onDoubleClick={(e) => e.stopPropagation()}
          >
            ×
          </button>

          <div
            style={dot({ top: -28, left: "50%", transform: "translateX(-50%)", cursor: "grab" })}
            onPointerDown={(e) => { e.stopPropagation(); onRotateStart?.(e) }}
            onDoubleClick={(e) => e.stopPropagation()}
          />

          <div
            style={dot({ right: -6, top: "50%", transform: "translateY(-50%)", cursor: "e-resize" })}
            onPointerDown={(e) => { e.stopPropagation(); onResizeHStart?.(e) }}
            onDoubleClick={(e) => e.stopPropagation()}
          />

          <div
            style={dot({ bottom: -6, left: "50%", transform: "translateX(-50%)", cursor: "s-resize" })}
            onPointerDown={(e) => { e.stopPropagation(); onResizeVStart?.(e) }}
            onDoubleClick={(e) => e.stopPropagation()}
          />

          <div
            style={dot({ bottom: -6, right: -6, cursor: lockAspect ? "se-resize" : "nwse-resize" })}
            onPointerDown={(e) => { e.stopPropagation(); onCornerStart?.(e) }}
            onDoubleClick={(e) => e.stopPropagation()}
          />
        </>
      )}
    </div>
  )
}

/** Eye icon; `off` draws it crossed out (the action "hide"). */
function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 20L20 4" />}
    </svg>
  )
}
