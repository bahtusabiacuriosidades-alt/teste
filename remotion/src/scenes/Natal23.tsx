import React from 'react';
import { clamp, pop, easeOut, lerp } from '../lib';

/* #023 especial de Natal: louça, presentes, fogos, mágica. Clubes só por cores (camisas sem escudo). */
const FONT = 'Montserrat, sans-serif';
const PRATO: React.FC<{ s?: number; r?: number; sujo?: boolean }> = ({ s = 1, r = 0, sujo }) => (
  <g transform={`scale(${s}) rotate(${r})`}>
    <ellipse rx={70} ry={20} fill="#FAFAFA" stroke="#8FA3B8" strokeWidth={4} />
    <ellipse rx={46} ry={12} fill="none" stroke="#5C7EA8" strokeWidth={3} />
    {sujo && <><ellipse cx={-14} cy={-2} rx={16} ry={5} fill="#A0522D" opacity={0.7} /><ellipse cx={18} cy={3} rx={10} ry={4} fill="#C0392B" opacity={0.6} /></>}
  </g>
);
/* pilha de louça suja (k: 0..1 entrada) ou arrumada e brilhando (limpa) */
export const PilhaLouca: React.FC<{ t: number; k: number; limpa?: number }> = ({ t, k, limpa = 0 }) => {
  if (k <= 0) return null;
  const n = 16;
  return (
    <g transform={`scale(${k})`}>
      {limpa < 1 && (
        <g opacity={1 - limpa}>
          <path d="M-170,-10 L-150,-120 L150,-120 L170,-10 Z" fill="#7B8A99" />
          {Array.from({ length: n }).map((_, i) => (
            <g key={i} transform={`translate(${Math.sin(i * 2.1) * 40},${-140 - i * 26}) `}><PRATO r={Math.sin(i * 1.7) * 14} sujo /></g>
          ))}
          <g transform="translate(-120,-200) rotate(-25)"><rect x={-40} y={-30} width={80} height={60} rx={10} fill="#555" /><rect x={40} y={-8} width={60} height={14} rx={6} fill="#333" /></g>
          <g transform="translate(130,-260) rotate(30)"><rect x={-36} y={-26} width={72} height={52} rx={10} fill="#8D6E63" /></g>
          {[[-60, -560], [40, -600], [0, -640]].map(([x, y], i) => <path key={i} d={`M${x},${y} q${10 + i * 4},-30 0,-60`} stroke="rgba(90,120,60,.6)" strokeWidth={6} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} />)}
        </g>
      )}
      {limpa > 0 && (
        <g opacity={limpa}>
          {Array.from({ length: 12 }).map((_, i) => <g key={i} transform={`translate(0,${-16 - i * 14})`}><PRATO s={0.95} /></g>)}
          {Array.from({ length: 6 }).map((_, i) => {
            const a = t * 2 + i;
            return <path key={i} transform={`translate(${Math.cos(a) * 110},${-120 + Math.sin(a * 1.3) * 90}) scale(${0.6 + 0.4 * Math.sin(t * 6 + i)})`} d="M0,-18 L5,-5 L18,0 L5,5 L0,18 L-5,5 L-18,0 L-5,-5 Z" fill="#FFE27A" />;
          })}
        </g>
      )}
    </g>
  );
};
/* pratos voando da pilha suja até a pilha limpa, com faíscas */
export const PratosVoando: React.FC<{ t: number; a: number; b: number; de: [number, number]; para: [number, number] }> = ({ t, a, b, de, para }) => {
  if (t < a || t > b + 0.6) return null;
  return (
    <g>
      {Array.from({ length: 10 }).map((_, i) => {
        const s0 = a + i * ((b - a) / 10);
        const p = clamp((t - s0) / 0.9);
        if (p <= 0 || p >= 1) return null;
        const x = lerp(de[0], para[0], p) + Math.sin(p * Math.PI * 2 + i) * 90;
        const y = lerp(de[1] - 300, para[1] - 200, p) - Math.sin(p * Math.PI) * 380;
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <PRATO s={0.8} r={p * 720 + i * 40} sujo={p < 0.45} />
            {[0, 1, 2].map((k) => <circle key={k} cx={-30 - k * 26} cy={10 + Math.sin(t * 20 + k) * 8} r={8 - k * 2} fill="#FFE27A" opacity={0.8 - k * 0.25} />)}
          </g>
        );
      })}
    </g>
  );
};
/* fogos de artifício no céu */
const CORES = ['#FFD54F', '#FF5252', '#69F0AE', '#40C4FF', '#FF80AB', '#FFFFFF'];
export const Fogos: React.FC<{ t: number; ats: number[] }> = ({ t, ats }) => (
  <g>
    {ats.map((at, j) => {
      const p = (t - at) / 1.8;
      if (p < 0 || p > 1) return null;
      const cx = 200 + ((j * 317) % 700), cy = 220 + ((j * 131) % 300);
      const cor = CORES[j % CORES.length];
      const r = easeOut(clamp(p * 1.6)) * (150 + (j % 3) * 40);
      return (
        <g key={j} opacity={1 - p * p}>
          {Array.from({ length: 18 }).map((_, i) => {
            const a = (i / 18) * Math.PI * 2;
            return <circle key={i} cx={cx + Math.cos(a) * r} cy={cy + Math.sin(a) * r + p * p * 80} r={6 - p * 3} fill={cor} />;
          })}
          <circle cx={cx} cy={cy} r={40 * (1 - p)} fill="#fff" opacity={0.5 * (1 - p)} />
        </g>
      );
    })}
  </g>
);
/* caixa de presente que abre */
export const Presente: React.FC<{ t: number; abre: number; cor?: string }> = ({ t, abre, cor = '#2E7D32' }) => {
  const o = easeOut(clamp((t - abre) / 0.35));
  return (
    <g>
      <rect x={-70} y={-110} width={140} height={110} rx={8} fill={cor} stroke="#fff" strokeWidth={4} />
      <rect x={-12} y={-110} width={24} height={110} fill="#FFD54F" />
      <g transform={`translate(${o * 90},${-110 - o * 120}) rotate(${o * 40})`}>
        <rect x={-80} y={-26} width={160} height={30} rx={6} fill={cor} stroke="#fff" strokeWidth={4} />
        <rect x={-12} y={-26} width={24} height={30} fill="#FFD54F" />
        <path d="M0,-26 C-40,-70 -60,-30 0,-26 C60,-30 40,-70 0,-26" fill="#FFD54F" />
      </g>
    </g>
  );
};
/* camisa genérica listrada (sem escudo) */
export const Camisa: React.FC<{ cores: string[]; s?: number }> = ({ cores, s = 1 }) => {
  const id = 'cam' + cores.join('').replace(/#/g, '');
  return (
    <g transform={`scale(${s})`}>
      <defs>
        <pattern id={id} width={cores.length * 34} height={10} patternUnits="userSpaceOnUse">
          {cores.map((c, i) => <rect key={i} x={i * 34} y={0} width={34} height={10} fill={c} />)}
        </pattern>
      </defs>
      <path d="M-90,-160 L-40,-180 Q0,-150 40,-180 L90,-160 L150,-90 L105,-55 L80,-80 L80,140 L-80,140 L-80,-80 L-105,-55 L-150,-90 Z" fill={`url(#${id})`} stroke="#1A1A1A" strokeWidth={6} strokeLinejoin="round" />
      <path d="M-40,-180 Q0,-140 40,-180" stroke="#fff" strokeWidth={10} fill="none" />
    </g>
  );
};
export const Painel: React.FC<{ w: number; h: number; borda: string; children: React.ReactNode; papel?: boolean }> = ({ w, h, borda, children, papel }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill={papel ? '#FFF6E0' : 'rgba(14,12,20,.94)'} stroke={borda} strokeWidth={8} />
    {children}
  </g>
);
export const T: React.FC<{ x?: number; y: number; s: number; c?: string; f?: string; children: React.ReactNode; r?: number }> = ({ x = 0, y, s, c = '#fff', f = FONT, children, r = 0 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor="middle" fontFamily={f} fontWeight={900} transform={r ? `rotate(${r} ${x} ${y})` : undefined}>{children}</text>
);
export const Coracao: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <path transform={`scale(${s})`} d="M0,30 C-60,-10 -50,-60 -20,-60 C-6,-60 0,-48 0,-40 C0,-48 6,-60 20,-60 C50,-60 60,-10 0,30 Z" fill="#E53935" stroke="#fff" strokeWidth={5} />
);
export { pop };
