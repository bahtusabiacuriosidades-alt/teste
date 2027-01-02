import React from 'react';
/* Gorro do Papai Noel (especial de Natal #023). (cx, by) = centro da barra branca; w = largura da barra. */
export const GorroNoel: React.FC<{ cx?: number; by: number; w: number; side?: 1 | -1 }> = ({ cx = 0, by, w, side = 1 }) => {
  const h = w * 0.95, hw = w / 2;
  const tipX = cx + side * w * 0.62, tipY = by - h * 0.62;
  return (
    <g>
      <path d={`M${cx - hw * 0.92},${by} C${cx - hw * 0.8},${by - h * 0.85} ${cx + hw * 0.5},${by - h * 1.05} ${tipX},${tipY} C${cx + side * w * 0.45},${by - h * 0.5} ${cx + hw * 0.92},${by - h * 0.25} ${cx + hw * 0.92},${by} Z`} fill="#C62828" />
      <path d={`M${cx - hw * 0.6},${by - 6} C${cx - hw * 0.4},${by - h * 0.7} ${cx + hw * 0.2},${by - h * 0.86} ${tipX - side * 10},${tipY + 8}`} stroke="rgba(255,255,255,.18)" strokeWidth={w * 0.05} fill="none" strokeLinecap="round" />
      <path d={`M${cx + hw * 0.92},${by} C${cx + hw * 0.9},${by - h * 0.3} ${cx + side * w * 0.5},${by - h * 0.45} ${tipX},${tipY}`} stroke="rgba(80,0,0,.35)" strokeWidth={w * 0.06} fill="none" />
      <rect x={cx - hw} y={by - w * 0.09} width={w} height={w * 0.2} rx={w * 0.1} fill="#F7F3EE" stroke="rgba(0,0,0,.08)" strokeWidth={3} />
      {Array.from({ length: 7 }).map((_, i) => <circle key={i} cx={cx - hw + w * 0.08 + i * w * 0.14} cy={by + (i % 2 ? 3 : -3)} r={w * 0.035} fill="#FFFFFF" />)}
      <circle cx={tipX} cy={tipY} r={w * 0.11} fill="#FFFFFF" stroke="rgba(0,0,0,.08)" strokeWidth={3} />
    </g>
  );
};
