import type { WofEvent } from "@/lib/wall-of-faith/model";
import EventPhoto from "../EventPhoto";

type Parts = { photo: boolean; significance: string | null; youtubeUrl: string | null };

// What opening a row adds: the photo at full size, what the event meant, the video. The row above
// already carries the date, milestone, title and description, so none of that is repeated here.
export default function SpineDetail({ id, event, parts }: { id: string; event: WofEvent; parts: Parts }) {
  return (
    <div
      id={id}
      role="region"
      aria-label={`${event.title}: details`}
      className="wof-detail relative z-10 mt-4 ml-[80px] sm:mx-auto sm:max-w-[560px] overflow-hidden rounded-2xl border border-[#e8dccb] bg-[#fffaf4] [overflow-wrap:anywhere]"
    >
      {parts.photo && event.imageUrl && (
        <div className="relative w-full aspect-[3/2]">
          <EventPhoto event={{ ...event, imageUrl: event.imageUrl }} sizes="(max-width: 640px) 80vw, 560px" />
        </div>
      )}
      {(parts.significance || parts.youtubeUrl) && (
        <div className="p-4 sm:p-6">
          {parts.significance && (
            <p className="text-[15px] sm:text-base leading-relaxed text-[#4a3a26] [text-wrap:pretty]">{parts.significance}</p>
          )}
          {parts.youtubeUrl && (
            <a
              href={parts.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-sm font-bold text-[#b00000] underline-offset-4 hover:underline ${parts.significance ? "mt-3" : ""}`}
            >
              <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 fill-current">
                <path d="M2.5 1.2v9.6L10.5 6z" />
              </svg>
              Watch on YouTube
            </a>
          )}
        </div>
      )}
    </div>
  );
}
