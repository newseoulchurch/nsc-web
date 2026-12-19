"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"

/** `alt` is the volunteer-written description; null falls back to "Announcement poster N of M". */
export type Slide = { id: string; url: string; alt: string | null }

type OriginRect = { x: number; y: number; width: number; height: number }

type Props = {
  slides: Slide[]
  startIndex: number
  originRect?: OriginRect | null
  onClose: () => void
}

const SLIDE_MS = 260
const OPEN_MS = 380
const CLOSE_MS = 220
const SWIPE_DISTANCE = 60 // px
const SWIPE_VELOCITY = 0.45 // px per ms, a quick flick
const AXIS_LOCK = 8 // px of movement before deciding horizontal vs vertical
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)"

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(query.matches)
    const onChange = () => setReduced(query.matches)
    query.addEventListener("change", onChange)
    return () => query.removeEventListener("change", onChange)
  }, [])
  return reduced
}

function readReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

type Gesture = {
  pointerId: number
  startX: number
  startY: number
  startTime: number
  axis: "x" | "y" | null
}

export default function BulletinSlideshow({ slides, startIndex, originRect, onClose }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const count = slides.length
  const [index, setIndex] = useState(() => Math.min(Math.max(startIndex, 0), count - 1))
  // -1 = sliding to previous, 1 = sliding to next, 0 = at rest
  const [sliding, setSliding] = useState<-1 | 0 | 1>(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  // True for the one frame where the track jumps back to the centre slot after a slide.
  const [instant, setInstant] = useState(false)

  const dialogRef = useRef<HTMLDivElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)
  const currentImgRef = useRef<HTMLImageElement>(null)
  const gestureRef = useRef<Gesture | null>(null)
  const suppressClickRef = useRef(false)
  const closingRef = useRef(false)
  const openerRef = useRef<Element | null>(null)
  const busyRef = useRef(false)

  const hasPrev = index > 0
  const hasNext = index < count - 1

  // ── Navigation ────────────────────────────────────────────────────────
  const go = useCallback((dir: -1 | 1) => {
    if (busyRef.current || closingRef.current) return
    const target = index + dir
    if (target < 0 || target >= count) {
      setDragX(0)
      return
    }
    if (readReducedMotion()) {
      setDragX(0)
      setIndex(target)
      return
    }
    busyRef.current = true
    setSliding(dir)
    window.setTimeout(() => {
      // Swap the slot contents and drop back to the centre slot in the same frame,
      // with transitions off, so nothing visibly jumps.
      setInstant(true)
      setSliding(0)
      setDragX(0)
      setIndex(target)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setInstant(false)
        busyRef.current = false
      }))
    }, SLIDE_MS)
  }, [index, count])

  // ── Close ─────────────────────────────────────────────────────────────
  const close = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    const overlay = overlayRef.current
    const img = currentImgRef.current
    if (!overlay || readReducedMotion()) {
      onClose()
      return
    }
    overlay.style.transition = `opacity ${CLOSE_MS}ms ease`
    overlay.style.opacity = "0"
    if (img && originRect && index === startIndex) {
      img.style.transition = `transform ${CLOSE_MS}ms cubic-bezier(0.4, 0, 1, 1)`
      img.style.transform = transformToOrigin(img, originRect)
    }
    window.setTimeout(onClose, CLOSE_MS)
  }, [onClose, originRect, index, startIndex])

  // ── Open: fade in, grow the poster out of its spot on the board ───────
  useLayoutEffect(() => {
    openerRef.current = document.activeElement
    const overlay = overlayRef.current
    if (!overlay) return
    if (readReducedMotion()) {
      overlay.style.opacity = "1"
      return
    }
    overlay.style.opacity = "0"
    const img = currentImgRef.current

    function run() {
      const el = currentImgRef.current
      const ov = overlayRef.current
      if (!ov) return
      if (el && originRect) {
        el.style.transition = "none"
        el.style.transform = transformToOrigin(el, originRect)
      }
      requestAnimationFrame(() => requestAnimationFrame(() => {
        ov.style.transition = `opacity ${OPEN_MS - 80}ms ease`
        ov.style.opacity = "1"
        if (el && originRect) {
          el.style.transition = `transform ${OPEN_MS}ms ${EASE}`
          el.style.transform = "none"
        }
      }))
    }

    if (!img || !originRect || (img.complete && img.naturalWidth > 0)) run()
    else {
      img.addEventListener("load", run, { once: true })
      img.addEventListener("error", run, { once: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Focus in, lock page scroll, give focus back on close ──────────────
  useEffect(() => {
    dialogRef.current?.focus({ preventScroll: true })
    const body = document.body
    const previousOverflow = body.style.overflow
    body.style.overflow = "hidden"
    const opener = openerRef.current
    return () => {
      body.style.overflow = previousOverflow
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  // ── Keyboard: arrows, Escape, keep Tab inside the dialog ──────────────
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); close(); return }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); return }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); return }
      if (e.key === "Tab") trapTab(e, dialogRef.current)
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [go, close])

  // ── Swipe ─────────────────────────────────────────────────────────────
  function onPointerDown(e: React.PointerEvent) {
    if (e.button !== 0 || busyRef.current || closingRef.current) return
    if ((e.target as HTMLElement).closest("button")) return
    gestureRef.current = { pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, startTime: e.timeStamp, axis: null }
    suppressClickRef.current = false
  }

  function onPointerMove(e: React.PointerEvent) {
    const g = gestureRef.current
    if (!g || g.pointerId !== e.pointerId) return
    const dx = e.clientX - g.startX
    const dy = e.clientY - g.startY
    if (!g.axis) {
      if (Math.abs(dx) < AXIS_LOCK && Math.abs(dy) < AXIS_LOCK) return
      g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
      suppressClickRef.current = true
      if (g.axis === "x") {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDragging(true)
      }
    }
    if (g.axis !== "x" || count < 2) return
    // Pull feels heavier when there is nothing further that way.
    const atEdge = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext)
    setDragX(atEdge ? dx * 0.3 : dx)
  }

  function onPointerUp(e: React.PointerEvent) {
    const g = gestureRef.current
    gestureRef.current = null
    if (!g || g.pointerId !== e.pointerId) return
    setDragging(false)
    if (g.axis !== "x") return
    const dx = e.clientX - g.startX
    const velocity = Math.abs(dx) / Math.max(1, e.timeStamp - g.startTime)
    const committed = Math.abs(dx) > SWIPE_DISTANCE || velocity > SWIPE_VELOCITY
    if (committed && dx < 0 && hasNext) go(1)
    else if (committed && dx > 0 && hasPrev) go(-1)
    else setDragX(0)
  }

  function onPointerCancel() {
    gestureRef.current = null
    setDragging(false)
    setDragX(0)
  }

  // Tapping the dark area (not the poster, not a control) closes.
  function onBackdropClick(e: React.MouseEvent) {
    if (suppressClickRef.current) { suppressClickRef.current = false; return }
    const target = e.target as HTMLElement
    if (target.closest("img, button")) return
    close()
  }

  // ── Render ────────────────────────────────────────────────────────────
  // Three slots: previous, current, next. The track rests on the middle one.
  const slots = [index - 1, index, index + 1]
  const trackShift = sliding === 1 ? -200 : sliding === -1 ? 0 : -100
  const animate = !dragging && !reducedMotion && !instant
  const current = slides[index]

  return (
    <div
      ref={overlayRef}
      className="fixed inset-0 z-50 bg-black/95 select-none"
      style={{ touchAction: "pan-y pinch-zoom" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onClick={onBackdropClick}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-roledescription="slideshow"
        aria-label="Announcement posters"
        tabIndex={-1}
        className="absolute inset-0 outline-none"
      >
        {/* Track */}
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="flex h-full"
            style={{
              width: "300%",
              transform: `translate3d(calc(${trackShift / 3}% + ${dragX}px), 0, 0)`,
              transition: animate ? `transform ${SLIDE_MS}ms ${EASE}` : "none",
            }}
          >
            {slots.map((slotIndex, position) => {
              const slide = slides[slotIndex]
              const isCurrent = position === 1
              return (
                <div
                  key={slide ? slide.id : `empty-${position}`}
                  className="flex h-full items-center justify-center px-3 pt-16 pb-14 sm:px-20 sm:pt-14 sm:pb-16"
                  style={{ width: `${100 / 3}%` }}
                  aria-hidden={isCurrent ? undefined : true}
                >
                  {slide && (
                    // Original upload, not a resized copy, so small print and QR codes stay crisp.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      ref={isCurrent ? currentImgRef : undefined}
                      src={slide.url}
                      alt={isCurrent ? slide.alt ?? `Announcement poster ${slotIndex + 1} of ${count}` : ""}
                      draggable={false}
                      decoding="async"
                      className="block max-h-full max-w-full object-contain rounded shadow-2xl"
                      style={{ willChange: "transform" }}
                    />
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Close */}
        <button
          type="button"
          aria-label="Close slideshow"
          onClick={close}
          className="absolute top-3 right-3 sm:top-4 sm:right-4 w-11 h-11 flex items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M3 3l12 12M15 3L3 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>

        {/* Previous / next */}
        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous poster"
              onClick={() => go(-1)}
              disabled={!hasPrev}
              className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/50 sm:bg-white/10 text-white hover:bg-white/20 disabled:opacity-0 disabled:pointer-events-none transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              aria-label="Next poster"
              onClick={() => go(1)}
              disabled={!hasNext}
              className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full bg-black/50 sm:bg-white/10 text-white hover:bg-white/20 disabled:opacity-0 disabled:pointer-events-none transition-opacity focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <Chevron direction="right" />
            </button>
          </>
        )}

        {/* Counter */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs tabular-nums text-white/80">
          <span aria-hidden="true">{index + 1} / {count}</span>
          <span className="sr-only" aria-live="polite" aria-atomic="true">
            Poster {index + 1} of {count}{current?.alt ? `: ${current.alt}` : ""}
          </span>
        </div>
      </div>
    </div>
  )
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path
        d={direction === "left" ? "M12.5 4l-6 6 6 6" : "M7.5 4l6 6-6 6"}
        stroke="currentColor"
        strokeWidth="2.2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function transformToOrigin(img: HTMLImageElement, origin: OriginRect): string {
  const r = img.getBoundingClientRect()
  if (r.width === 0 || r.height === 0) return "none"
  const dx = origin.x + origin.width / 2 - (r.x + r.width / 2)
  const dy = origin.y + origin.height / 2 - (r.y + r.height / 2)
  return `translate(${dx}px, ${dy}px) scale(${origin.width / r.width}, ${origin.height / r.height})`
}

function trapTab(e: KeyboardEvent, container: HTMLElement | null) {
  if (!container) return
  const focusable = Array.from(
    container.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")
  )
  if (focusable.length === 0) { e.preventDefault(); return }
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement
  if (e.shiftKey && (active === first || active === container)) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && (active === last || !container.contains(active))) {
    e.preventDefault()
    first.focus()
  }
}
