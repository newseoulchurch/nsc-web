import type { SupabaseClient } from "@supabase/supabase-js"
import { BOARD_HEIGHT } from "@/components/bulletin/noteOptions"
import { isLive, seoulToday } from "@/components/bulletin/visibility"
import { parseBulletinItem } from "@/types/bulletin"
import type { BulletinItem } from "@/types/bulletin"

type LoadOptions = {
  /** Public page: drop hidden and out-of-schedule items so they never reach the visitor's browser. */
  liveOnly?: boolean
}

export async function loadBoard(
  db: SupabaseClient,
  { liveOnly = false }: LoadOptions = {}
): Promise<{ items: BulletinItem[]; boardHeight: number }> {
  const [{ data: rows }, { data: settings }] = await Promise.all([
    db.from("bulletin_items").select("*").order("created_at", { ascending: true }),
    db.from("bulletin_settings").select("board_height").eq("id", 1).maybeSingle(),
  ])

  const today = seoulToday()
  const items = (rows ?? [])
    .map((row) => parseBulletinItem(row as Record<string, unknown>))
    .filter((item): item is BulletinItem => item !== null)
    .filter((item) => !liveOnly || isLive(item, today))

  return { items, boardHeight: settings?.board_height ?? BOARD_HEIGHT.default }
}
