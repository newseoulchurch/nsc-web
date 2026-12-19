"use client";

import { useEffect, useRef } from "react";

/**
 * A short looping staff clip. These used to be animated GIFs, which next/image can't compress:
 * they went out at 2-5 MB each and used up Vercel's image optimization quota.
 * `src` has no extension: `${src}.mp4` is the clip and `${src}.jpg` the still shown until it plays.
 */
export default function StaffVideo({ src, name }: { src: string; name: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Nothing is downloaded until the clip is near the screen; it pauses again once it leaves.
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          // Rejected when the browser blocks autoplay (e.g. iOS Low Power Mode); the still stays.
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "100px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="rounded-md"
      poster={`${src}.jpg`}
      width={275}
      height={275}
      preload="none"
      muted
      loop
      playsInline
      role="img"
      aria-label={name}
    >
      <source src={`${src}.mp4`} type="video/mp4" />
    </video>
  );
}
