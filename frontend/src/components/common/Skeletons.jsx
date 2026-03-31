// Reusable skeleton loading components
export function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden bg-white shadow-card">
      <div className="aspect-square skeleton" />
      <div className="p-4 space-y-2.5">
        <div className="h-3 skeleton rounded w-1/3" />
        <div className="h-4 skeleton rounded w-5/6" />
        <div className="h-4 skeleton rounded w-2/3" />
        <div className="h-5 skeleton rounded w-1/2 mt-3" />
      </div>
    </div>
  );
}

export function SkeletonText({ lines = 3, className = '' }) {
  return (
    <div className={`space-y-2 ${className}`}>
      {Array.from({ length: lines }).map((_, i) => (
        <div
          key={i}
          className="skeleton rounded h-4"
          style={{ width: i === lines - 1 ? '60%' : '100%' }}
        />
      ))}
    </div>
  );
}

export function SkeletonAvatar({ size = 'md' }) {
  const sizes = { sm: 'w-8 h-8', md: 'w-12 h-12', lg: 'w-16 h-16', xl: 'w-24 h-24' };
  return <div className={`${sizes[size]} skeleton rounded-full`} />;
}

export function SkeletonTable({ rows = 5, cols = 5 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4">
          {Array.from({ length: cols }).map((_, j) => (
            <div key={j} className="flex-1 h-5 skeleton rounded" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonProductGrid({ count = 10 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
      {Array.from({ length: count }).map((_, i) => <SkeletonCard key={i} />)}
    </div>
  );
}

export function SkeletonDetailPage() {
  return (
    <div className="page-container py-10">
      <div className="grid lg:grid-cols-2 gap-12">
        <div className="aspect-square skeleton rounded-3xl" />
        <div className="space-y-5">
          <div className="h-4 skeleton rounded w-24" />
          <div className="h-10 skeleton rounded w-4/5" />
          <div className="h-4 skeleton rounded w-1/3" />
          <div className="h-8 skeleton rounded w-1/4" />
          <SkeletonText lines={4} />
          <div className="flex gap-3 mt-6">
            <div className="h-14 skeleton rounded-xl flex-1" />
            <div className="h-14 w-14 skeleton rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
