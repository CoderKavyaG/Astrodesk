import React from 'react';

export default function ConstellationBg() {
  const stars = [
    { x: 30, y: 40 }, { x: 50, y: 35 }, { x: 75, y: 55 }, { x: 100, y: 45 },
    { x: 120, y: 70 }, { x: 145, y: 60 }, { x: 160, y: 95 }, { x: 130, y: 110 },
    { x: 105, y: 125 }, { x: 80, y: 105 }, { x: 55, y: 115 }, { x: 35, y: 90 },
    { x: 20, y: 130 }, { x: 45, y: 160 }, { x: 70, y: 175 }, { x: 95, y: 155 },
    { x: 125, y: 165 }, { x: 150, y: 140 }, { x: 165, y: 180 }, { x: 135, y: 205 },
    { x: 110, y: 220 }, { x: 85, y: 210 }, { x: 60, y: 225 }, { x: 30, y: 200 },
    { x: 15, y: 170 }, { x: 150, y: 220 }, { x: 10, y: 50 }, { x: 170, y: 30 },
    { x: 90, y: 15 }, { x: 110, y: 90 }
  ];

  const connections = [
    { from: 0, to: 1 }, { from: 1, to: 2 }, { from: 2, to: 3 }, { from: 3, to: 4 },
    { from: 4, to: 5 }, { from: 5, to: 6 }, { from: 6, to: 7 }, { from: 7, to: 8 },
    { from: 8, to: 9 }, { from: 9, to: 10 }, { from: 10, to: 11 }, { from: 11, to: 0 },
    { from: 8, to: 15 }, { from: 15, to: 17 }, { from: 13, to: 14 }, { from: 14, to: 21 },
    { from: 21, to: 22 }, { from: 22, to: 20 }, { from: 20, to: 19 }, { from: 19, to: 18 }
  ];

  return (
    <svg
      className="absolute top-0 right-0 w-[180px] h-[240px] opacity-[0.04] pointer-events-none text-[--text-primary]"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 180 240"
      fill="none"
    >
      {connections.map((c, i) => {
        const p1 = stars[c.from];
        const p2 = stars[c.to];
        return (
          <line
            key={i}
            x1={p1.x}
            y1={p1.y}
            x2={p2.x}
            y2={p2.y}
            stroke="currentColor"
            strokeWidth="0.5"
            strokeDasharray="2 2"
          />
        );
      })}
      {stars.map((s, i) => (
        <circle
          key={i}
          cx={s.x}
          cy={s.y}
          r="1.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}
