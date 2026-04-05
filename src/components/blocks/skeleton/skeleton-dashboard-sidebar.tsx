"use client";

import { Skeleton } from "@/components/ui/skeleton";

const sidebarNavWidths = ["w-24", "w-20", "w-28", "w-16", "w-22", "w-20", "w-24"];
const statLabelWidths = ["w-16", "w-20", "w-14"];
const statValueWidths = ["w-20", "w-24", "w-18"];
const rowTitleWidths = ["w-full", "w-11/12", "w-full", "w-10/12"];
const rowSubWidths = ["w-3/4", "w-2/3", "w-4/5", "w-1/2"];

export default function SkeletonDashboardSidebar() {
  return (
    <section className="mx-auto w-full max-w-4xl p-4">
      <div className="overflow-hidden rounded-lg border bg-card">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-48 shrink-0 border-r">
            {/* Logo */}
            <div className="border-b px-4 py-3">
              <Skeleton className="h-6 w-24" />
            </div>

            {/* Nav Items */}
            <div className="divide-y">
              {sidebarNavWidths.map((w, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="size-5 shrink-0 rounded-md" />
                  <Skeleton className={`h-3 ${w}`} />
                </div>
              ))}
            </div>

            {/* Bottom Item */}
            <div className="border-t px-4 py-3">
              <div className="flex items-center gap-3">
                <Skeleton className="size-5 shrink-0 rounded-md" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Header */}
            <div className="border-b px-4 py-3">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-40" />
                <div className="flex items-center gap-2">
                  <Skeleton className="h-7 w-20 rounded-md" />
                  <Skeleton className="size-8 rounded-full" />
                </div>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 divide-x border-b">
              {statLabelWidths.map((labelW, i) => (
                <div key={i} className="flex flex-col gap-2 px-4 py-4">
                  <Skeleton className={`h-3 ${labelW}`} />
                  <Skeleton className={`h-7 ${statValueWidths[i]}`} />
                  <Skeleton className="h-3 w-12" />
                </div>
              ))}
            </div>

            {/* Content Area */}
            <div className="space-y-4 p-4">
              <Skeleton className="h-4 w-32" />
              <div className="space-y-3">
                {rowTitleWidths.map((titleW, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="size-10 shrink-0 rounded-md" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className={`h-4 ${titleW}`} />
                      <Skeleton className={`h-3 ${rowSubWidths[i]}`} />
                    </div>
                    <Skeleton className="h-7 w-16 rounded-md" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
