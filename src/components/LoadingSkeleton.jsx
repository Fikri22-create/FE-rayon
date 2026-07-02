import React from 'react';

const LoadingSkeleton = ({ type = 'table' }) => {
  if (type === 'cards') {
    return (
      <div className="grid gap-6 md:grid-cols-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-slate-200 border border-slate-100" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-pulse w-full">
      <div className="h-10 w-48 rounded-xl bg-slate-200" />
      <div className="h-64 rounded-2xl bg-slate-200 border border-slate-100" />
    </div>
  );
};

export default LoadingSkeleton;
