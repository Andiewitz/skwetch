"use client";

import { cn } from "@/lib/utils";

function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-shimmer rounded-md", className)} />;
}

export function SidebarSkeleton() {
  return (
    <aside className="flex h-screen w-[240px] shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="flex items-center gap-2 px-4 py-3">
        <SkeletonBlock className="h-6 w-6 rounded" />
        <SkeletonBlock className="h-4 w-20" />
        <div className="ml-auto">
          <SkeletonBlock className="h-4 w-4 rounded" />
        </div>
      </div>

      <div className="px-3 pb-2">
        <SkeletonBlock className="h-8 w-full rounded-md" />
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-1">
        <div className="space-y-0.5">
          {[1, 2].map((i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5">
              <SkeletonBlock className="h-4 w-4 rounded" />
              <SkeletonBlock className="h-3.5 w-16" />
            </div>
          ))}
        </div>

        <div className="mt-5">
          <div className="flex items-center gap-2 px-2.5 py-1.5">
            <SkeletonBlock className="h-3 w-3 rounded" />
            <SkeletonBlock className="h-3.5 w-28" />
            <SkeletonBlock className="ml-auto h-4 w-8 rounded" />
          </div>
          <div className="ml-6 mt-1 space-y-0.5 border-l border-border pl-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5">
                <SkeletonBlock className="h-4 w-4 rounded" />
                <SkeletonBlock className="h-3.5 w-16" />
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-center gap-2 px-2.5 py-1.5">
            <SkeletonBlock className="h-3 w-3 rounded" />
            <SkeletonBlock className="h-3.5 w-14" />
          </div>
          <div className="ml-6 mt-1 space-y-0.5 border-l border-border pl-3">
            <div className="flex items-center gap-2.5 rounded-md px-2.5 py-1.5">
              <SkeletonBlock className="h-4 w-4 rounded" />
              <SkeletonBlock className="h-3.5 w-24" />
            </div>
          </div>
        </div>
      </nav>

      <div className="mx-3 mb-3 rounded-lg border border-border bg-background p-3">
        <div className="mb-2 flex items-center gap-2">
          <SkeletonBlock className="h-4 w-4 rounded" />
          <SkeletonBlock className="h-3 w-32" />
        </div>
        <SkeletonBlock className="mb-2 h-2.5 w-24" />
        <SkeletonBlock className="h-7 w-full rounded-md" />
      </div>
    </aside>
  );
}

export function HeaderSkeleton() {
  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-background px-4">
      <SkeletonBlock className="h-4 w-16" />
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <SkeletonBlock key={i} className="h-6 w-16 rounded-full" />
        ))}
        <SkeletonBlock className="ml-2 h-7 w-7 rounded-md" />
      </div>
    </header>
  );
}

export function DashboardContentSkeleton() {
  return (
    <div className="flex-1 overflow-y-auto">
      <div className="border-b border-border bg-background px-6 py-3">
        <SkeletonBlock className="mb-3 h-3 w-48" />
        <div className="flex gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-[180px] shrink-0">
              <SkeletonBlock className="mb-2 h-[100px] w-full rounded-lg" />
              <SkeletonBlock className="mb-1 h-3 w-28" />
              <SkeletonBlock className="h-2.5 w-20" />
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-b border-border bg-background px-6 py-2">
        <div className="flex items-center gap-1">
          {[1, 2, 3].map((i) => (
            <SkeletonBlock key={i} className="h-6 w-20 rounded-md" />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <SkeletonBlock className="h-6 w-28 rounded-md" />
          <SkeletonBlock className="h-6 w-20 rounded-md" />
          <SkeletonBlock className="h-6 w-14 rounded-md" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 p-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-border bg-card">
            <SkeletonBlock className="h-[140px] w-full rounded-t-lg" />
            <div className="flex items-center gap-2 p-3">
              <SkeletonBlock className="h-5 w-5 rounded" />
              <div className="flex-1">
                <SkeletonBlock className="mb-1 h-3 w-24" />
                <SkeletonBlock className="h-2.5 w-16" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
