"use client";

import { Skeleton } from "@/components/ui/skeleton";

const statCards = [
  { labelWidth: "w-16", valueWidth: "w-20", trendWidth: "w-14" },
  { labelWidth: "w-20", valueWidth: "w-24", trendWidth: "w-16" },
  { labelWidth: "w-14", valueWidth: "w-18", trendWidth: "w-12" },
  { labelWidth: "w-18", valueWidth: "w-22", trendWidth: "w-16" },
];

export default function SkeletonDashboardStats() {
  return (
    <section className="mx-auto w-full max-w-2xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        {/* Header */}
        <div className="border-b px-4 py-3">
          <Skeleton className="h-4 w-24" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 divide-x divide-y md:grid-cols-4">
          {statCards.map((card, i) => (
            <div key={i} className="flex flex-col gap-3 px-4 py-4">
              <Skeleton className={`h-3 ${card.labelWidth}`} />
              <Skeleton className={`h-8 ${card.valueWidth}`} />
              <div className="flex items-center gap-1.5">
                <Skeleton className="size-3 rounded-full" />
                <Skeleton className={`h-3 ${card.trendWidth}`} />
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t px-4 py-2.5">
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-7 w-20 rounded-md" />
          </div>
        </div>
      </div>
    </section>
  );
}
