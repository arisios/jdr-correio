import React from 'react';

const COLORS = ['#C21874','#6F2DA8','#C79A3B','#007C91','#D96C2F','#4B1E6D','#1F5F6B'];

export default function Bandeirinhas({ className = '' }) {
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ height: 40 }}>
      <svg width="100%" height="40" viewBox="0 0 800 40" preserveAspectRatio="none">
        <path d="M0,8 Q100,2 200,8 Q300,14 400,8 Q500,2 600,8 Q700,14 800,8"
          stroke="#C79A3B" strokeWidth="1.5" fill="none" opacity="0.6" strokeDasharray="5,3" />
        {Array.from({ length: 20 }, (_, i) => {
          const x = (i / 19) * 780 + 10;
          const y = 8 + Math.sin((i / 19) * Math.PI * 2) * 3;
          return (
            <polygon key={i} points={`${x-8},${y} ${x+8},${y} ${x},${y+20}`}
              fill={COLORS[i % COLORS.length]} opacity="0.9" />
          );
        })}
      </svg>
    </div>
  );
}
