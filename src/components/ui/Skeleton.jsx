export function Skeleton({ className = '' }) {
  return <div className={`skeleton rounded-md ${className}`} />;
}

export function SkeletonCard() {
  return (
    <div className="rounded-[14px] border border-white/[0.06] bg-navy-850/80 p-5">
      <Skeleton className="h-3 w-24" />
      <Skeleton className="mt-4 h-8 w-32" />
      <Skeleton className="mt-4 h-10 w-full" />
    </div>
  );
}
