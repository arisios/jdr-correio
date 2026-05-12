import React from 'react';

export default function Bandeirinhas({ className = '' }) {
  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6',
    '#a855f7', '#ec4899', '#f59e0b', '#10b981', '#6366f1'
  ];

  return (
    <div className={`flex items-end justify-center gap-0 overflow-hidden ${className}`}>
      {/* Fio */}
      <div className="relative w-full flex items-start" style={{ height: '40px' }}>
        <svg width="100%" height="40" viewBox="0 0 800 40" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
          {/* Fio de barbante */}
          <path d="M0,8 Q100,2 200,8 Q300,14 400,8 Q500,2 600,8 Q700,14 800,8" 
                stroke="#92400e" strokeWidth="1.5" fill="none" opacity="0.6"/>
          
          {/* Bandeirinhas */}
          {Array.from({ length: 20 }, (_, i) => {
            const x = (i / 19) * 780 + 10;
            const y = 8 + Math.sin((i / 19) * Math.PI * 2) * 3;
            const color = colors[i % colors.length];
            return (
              <g key={i} transform={`translate(${x - 8}, ${y})`}>
                <polygon 
                  points="0,0 16,0 8,20" 
                  fill={color} 
                  opacity="0.85"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
