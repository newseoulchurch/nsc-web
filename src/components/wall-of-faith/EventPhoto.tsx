import Image from "next/image";
import type { WofEvent } from "@/lib/wall-of-faith/model";

type Props = { event: WofEvent & { imageUrl: string }; sizes: string; rounded?: "none" | "full" };

// Fills its positioned parent. Events without a photo never reach this: the timeline draws a marker instead.
export default function EventPhoto({ event, sizes, rounded = "none" }: Props) {
  return (
    <Image
      src={event.imageUrl}
      alt={event.title}
      fill
      sizes={sizes}
      className={`object-cover ${rounded === "full" ? "rounded-full" : ""}`}
    />
  );
}
