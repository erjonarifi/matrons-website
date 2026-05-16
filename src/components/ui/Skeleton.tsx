export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      className={`bg-gradient-to-r from-matrons-surface via-matrons-border to-matrons-surface bg-[length:200%_100%] animate-shimmer rounded ${className}`}
    />
  );
}

export function DressCardSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="h-4 w-2/3 mx-2" />
    </div>
  );
}

export function DressGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <DressCardSkeleton key={i} />
      ))}
    </div>
  );
}
