import React from 'react';

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-slate-200 dark:bg-slate-800 rounded ${className}`}></div>
);

export const SkeletonCard = () => (
  <div className="card-premium p-6 space-y-4">
    <div className="flex items-center space-x-4">
      <Skeleton className="w-12 h-12 rounded-2xl" />
      <div className="space-y-2 flex-1">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-3 w-1/2" />
      </div>
    </div>
    <Skeleton className="h-20 w-full rounded-xl" />
    <div className="flex justify-between items-center">
      <Skeleton className="h-8 w-24 rounded-lg" />
      <Skeleton className="h-8 w-24 rounded-lg" />
    </div>
  </div>
);

export const SkeletonList = ({ count = 3 }) => (
  <div className="grid grid-cols-1 gap-4">
    {Array(count).fill(0).map((_, i) => <SkeletonCard key={i} />)}
  </div>
);

export default Skeleton;
