import type { BulletinItem } from "@/types/bulletin"

export const ALT_TEXT_MAX = 300

/** Today's calendar date in Korea, as YYYY-MM-DD. Schedules are read in church time, not the server's. */
export function seoulToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(now)
}

export type ItemStatus =
  | { live: true }
  | { live: false; reason: "hidden" | "upcoming" | "ended"; label: string }

function shortDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
}

/** Whether visitors see the item today. Hidden wins; dates are inclusive whole days. */
export function itemStatus(item: BulletinItem, today: string = seoulToday()): ItemStatus {
  if (item.hidden) return { live: false, reason: "hidden", label: "Hidden" }
  if (item.show_from && today < item.show_from) {
    return { live: false, reason: "upcoming", label: `Shows from ${shortDate(item.show_from)}` }
  }
  if (item.hide_after && today > item.hide_after) {
    return { live: false, reason: "ended", label: `Ended ${shortDate(item.hide_after)}` }
  }
  return { live: true }
}

export function isLive(item: BulletinItem, today: string = seoulToday()): boolean {
  return itemStatus(item, today).live
}
