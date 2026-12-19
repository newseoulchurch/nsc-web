-- Bulletin: show/hide per item, optional schedule, poster descriptions.
-- Run once in the Supabase SQL editor BEFORE deploying feature/bulletin-slideshow.
-- Safe for the code that is live now: it never reads these columns, and its upsert only
-- writes the columns it sends.
alter table bulletin_items
  add column hidden boolean not null default false,
  add column show_from date,
  add column hide_after date,
  add column alt_text text;

alter table bulletin_items
  add constraint bulletin_items_schedule_order check (hide_after is null or show_from is null or hide_after >= show_from),
  add constraint bulletin_items_alt_text_len check (alt_text is null or char_length(alt_text) <= 300);
