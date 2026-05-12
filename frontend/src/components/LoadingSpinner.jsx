import React from 'react';

export default function LoadingSpinner({ size = 'md', text = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-10 h-10' };
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className={`${sizes[size]} border-2 border-amber-200 border-t-amber-500 rounded-full animate-spin`} />
      {text && <p className="text-sm text-amber-700">{text}</p>}
    </div>
  );
}
