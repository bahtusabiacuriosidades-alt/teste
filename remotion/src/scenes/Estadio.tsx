import React from 'react';

/* Cenário: estádio genérico à noite (quarta do futebol). Sem escudo, sem nome de estádio:
   arquibancada com torcida misturada (cores passadas em `cores`), refletores, placa de LED do canal e o gramado.
   `noite` 1 = noite fechada; 0 = fim de tarde (para variar entre episódios). */
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const EstadioWorld: React.FC<{ t: number; w?: number; h?: number; cores?: string[]; noite?: number; bandeiras?: string[][] }> = ({
  t, w = 1080, h = 1920, cores = ['#1E88E5', '#111', '#FFFFFF', '#D32F2F', '#FFFFFF', '#90CAF9'], noite = 1,
  bandeiras = [['#1E88E5', '#111', '#FFFFFF'], ['#D32F2F', '#FFFFFF', '#D32F2F']],
}) => {
  const L = -600, R = w + 600, W = R - L;
  const roof = h * 0.43, up0 = h * 0.45, up1 = h * 0.6, lo0 = h * 0.62, lo1 = h * 0.735, led0 = h * 0.74, led1 = h * 0.77, pitch = h * 0.77;
  const crowd = (y0: number, y1: number, step: number, r: number, seed: number) => {
    const out: React.ReactNode[] = [];
    let k = 0;
    for (let y = y0 + step / 2; y < y1; y += step * 0.86) {
      for (let x = L + ((y / step) % 2) * step * 0.5; x < R; x += step) {
        k++;
        const c = cores[Math.floor(rnd(k + seed) * cores.length)];
        const bob = Math.max(0, Math.sin(t * 6 + x * 0.02 + rnd(k) * 6)) * r * 0.5; // a "ola" leve
        out.push(<circle key={k} cx={x + (rnd(k * 3) - 0.5) * step * 0.4} cy={y - bob} r={r} fill={c} opacity={0.7} />);
      }
    }
    return out;
  };
  const ledTxt = 'BAH, TU SABIA?  ·  FUTEBOL GAÚCHO  ·  ';
  const ledShift = ((t * 120) % 1200);
  return (
    <g>
      <defs>
        <linearGradient id="esSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={noite ? '#070B1E' : '#2B2A5C'} />
          <stop offset="0.6" stopColor={noite ? '#16224A' : '#B5523F'} />
          <stop offset="1" stopColor={noite ? '#2A3A6E' : '#F0A35E'} />
        </linearGradient>
        <linearGradient id="esPitch" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F7D32" />
          <stop offset="1" stopColor="#1B5E20" />
        </linearGradient>
        <radialGradient id="esGlow">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="0.25" stopColor="#FFF6D0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFF6D0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="esBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBE6" stopOpacity="0.28" />
          <stop offset="1" stopColor="#FFFBE6" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="esStand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C2233" />
          <stop offset="1" stopColor="#2C3446" />
        </linearGradient>
      </defs>
      {/* céu e estrelas */}
      <rect x={L} y={-600} width={W} height={roof + 600} fill="url(#esSky)" />
      {noite > 0 && Array.from({ length: 70 }).map((_, i) => (
        <circle key={i} cx={L + rnd(i) * W} cy={-500 + rnd(i + 99) * (roof + 380)} r={1 + rnd(i + 7) * 2} fill="#fff" opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />
      ))}
      {/* cobertura e arquibancadas */}
      <path d={`M${L} ${roof + 40} L${L} ${roof} Q${w / 2} ${roof - 50} ${R} ${roof} L${R} ${roof + 40} Z`} fill="#0E121C" />
      <rect x={L} y={roof + 30} width={W} height={up0 - roof} fill="#141a28" />
      <rect x={L} y={up0} width={W} height={up1 - up0} fill="url(#esStand)" />
      {crowd(up0 + 6, up1 - 6, 30, 9, 1)}
      <rect x={L} y={up1} width={W} height={lo0 - up1} fill="#0F1320" />
      <rect x={L} y={lo0} width={W} height={lo1 - lo0} fill="url(#esStand)" />
      {crowd(lo0 + 6, lo1 - 6, 38, 12, 500)}
      {/* bandeirões só com as cores, balançando */}
      {[-260, 120, 520, 900, 1260].map((x, i) => {
        const cs = bandeiras[i % bandeiras.length];
        const sw = Math.sin(t * 3 + i) * 10;
        return (
          <g key={i} transform={`translate(${x},${lo0 - 10}) skewX(${sw})`}>
            {cs.map((c, j) => <rect key={j} x={j * 40} y={-70} width={40} height={90} fill={c} />)}
            <rect x={0} y={-70} width={120} height={90} fill="none" stroke="rgba(0,0,0,.35)" strokeWidth={3} />
          </g>
        );
      })}
      {/* placa de LED do canal */}
      <rect x={L} y={led0} width={W} height={led1 - led0} fill="#0A0A0A" />
      {Array.from({ length: 4 }).map((_, i) => (
        <text key={i} x={L + i * 1200 - ledShift} y={(led0 + led1) / 2 + 14} fontFamily="Montserrat" fontWeight={900} fontSize={40} fill="#D9A021" textLength={1160} lengthAdjust="spacingAndGlyphs">
          {ledTxt}{ledTxt}
        </text>
      ))}
      {/* gramado com faixas de corte (perspectiva: faixas crescem pra baixo) */}
      <rect x={L} y={pitch} width={W} height={h - pitch + 700} fill="url(#esPitch)" />
      {Array.from({ length: 9 }).map((_, i) => {
        const y = pitch + Math.pow(i / 9, 1.6) * (h - pitch + 600);
        const y2 = pitch + Math.pow((i + 0.5) / 9, 1.6) * (h - pitch + 600);
        return <rect key={i} x={L} y={y} width={W} height={y2 - y} fill="#3E9142" opacity={0.45} />;
      })}
      <line x1={L} y1={pitch + 60} x2={R} y2={pitch + 60} stroke="#F4F4F4" strokeWidth={6} opacity={0.85} />
      <path d={`M${w / 2 - 520} ${pitch + 60} Q${w / 2} ${pitch + 150} ${w / 2 + 520} ${pitch + 60}`} fill="none" stroke="#F4F4F4" strokeWidth={5} opacity={0.6} />
      {/* refletores: torres, luz e fachos */}
      {[[-120, 1], [w + 120, -1]].map(([x, d], i) => (
        <g key={i}>
          <polygon points={`${x},${h * 0.08} ${x + d * 900},${pitch + 400} ${x + d * 200},${pitch + 400}`} fill="url(#esBeam)" opacity={noite ? 1 : 0.4} />
          <rect x={x - 8} y={h * 0.08} width={16} height={roof - h * 0.08 + 40} fill="#2A2F3A" />
          <rect x={x - 70} y={h * 0.05} width={140} height={70} rx={8} fill="#E9ECF2" stroke="#2A2F3A" strokeWidth={6} />
          {[0, 1, 2].map((j) => [0, 1].map((k) => <circle key={`${j}${k}`} cx={x - 44 + j * 44} cy={h * 0.05 + 20 + k * 30} r={11} fill="#FFFDF0" />))}
          <circle cx={x} cy={h * 0.07} r={260} fill="url(#esGlow)" opacity={0.75 + 0.05 * Math.sin(t * 8 + i)} />
        </g>
      ))}
      {/* névoa leve de luz sobre o campo */}
      <rect x={L} y={lo1 - 60} width={W} height={160} fill="#FFFBE6" opacity={0.06} />
    </g>
  );
};
