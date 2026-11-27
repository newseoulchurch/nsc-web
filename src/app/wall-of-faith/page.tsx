import { Metadata } from "next";
import SpineTimeline from "@/components/wall-of-faith/spine/SpineTimeline";
import { loadWallOfFaith } from "@/lib/wall-of-faith/load";
import { adminDb } from "@/lib/wall-of-faith/server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Wall of Faith",
  description: "Every step of NSC's journey — from our first gathering to today.",
};

export default async function WallOfFaithPage() {
  const groups = await loadWallOfFaith(adminDb(), { includeReview: false });

  return (
    <div className="px-4 sm:px-8 lg:px-[85px]">
      {/* Header */}
      <section className="mt-[64px] sm:mt-[104px] py-[24px] sm:py-[31px] text-center">
        <h1 className="text-3xl sm:text-5xl font-black tracking-tight">WALL OF FAITH</h1>
        <p className="mt-4 text-base sm:text-lg text-gray-600">Every step of the journey.</p>
        <p className="mt-2 text-sm text-gray-600">Open a photo to see the moment and what it meant to us.</p>
      </section>

      {/* Timeline */}
      <SpineTimeline groups={groups} />
    </div>
  );
}
