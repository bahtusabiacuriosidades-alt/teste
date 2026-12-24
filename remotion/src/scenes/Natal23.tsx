import React from 'react';
import { clamp, pop, easeOut, lerp } from '../lib';
import { Pinheirinho, Ventilador } from './Natal';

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
export const PilhaLouca: React.FC<{ t: number; k: number; limpa?: number; sujaOnly?: boolean }> = ({ t, k, limpa = 0, sujaOnly }) => {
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
      {limpa > 0 && !sujaOnly && (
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

/* ---------- cenário: sala da casa do Lauro na noite de Natal (ceia + pia com louça) ---------- */
const LUZ = ['#FF5252', '#FFD54F', '#69F0AE', '#40C4FF', '#FF80AB'];
export const JANELA = { x: 300, y: 560, w: 330, h: 380 };
export const PIA = { x: 730, y: 1300 }; // centro da cuba
export const ESCORREDOR = { x: 822, y: 1290 };
export const LAREIRA = { x: 985, y: 1390 }; // centro da boca, no chão
export const CeiaWorld: React.FC<{ t: number; manha?: number; fogos?: number[]; fogo?: number }> = ({ t, manha = 0, fogos = [], fogo = 1 }) => {
  const J = JANELA;
  const ceuTop = manha > 0 ? `rgb(${lerp(11, 120, manha)},${lerp(18, 170, manha)},${lerp(53, 230, manha)})` : '#0B1235';
  const ceuBot = manha > 0 ? `rgb(${lerp(42, 255, manha)},${lerp(30, 190, manha)},${lerp(90, 150, manha)})` : '#2A1E5A';
  return (
    <g>
      <defs>
        <linearGradient id="cwParede" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A2E22" /><stop offset="1" stopColor="#8A4A32" /></linearGradient>
        <linearGradient id="cwPiso" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7A5232" /><stop offset="1" stopColor="#4E321E" /></linearGradient>
        <linearGradient id="cwCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={ceuTop} /><stop offset="1" stopColor={ceuBot} /></linearGradient>
        <radialGradient id="cwLuz" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFD99A" stopOpacity="0.45" /><stop offset="1" stopColor="#FFD99A" stopOpacity="0" /></radialGradient>
        <clipPath id="cwJan"><rect x={J.x} y={J.y} width={J.w} height={J.h} /></clipPath>
        <pattern id="cwPapel" width={80} height={80} patternUnits="userSpaceOnUse"><path d="M40,10 l6,14 l14,0 l-11,9 l4,14 l-13,-8 l-13,8 l4,-14 l-11,-9 l14,0 Z" fill="rgba(255,210,140,.07)" /></pattern>
      </defs>
      {/* parede e piso */}
      <rect x={-500} y={-400} width={2100} height={1780} fill="url(#cwParede)" />
      <rect x={-500} y={-400} width={2100} height={1780} fill="url(#cwPapel)" />
      <rect x={-500} y={1180} width={2100} height={200} fill="#6A3A24" />
      {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-500 + i * 75} y={1180} width={4} height={200} fill="rgba(0,0,0,.15)" />)}
      <rect x={-500} y={1176} width={2100} height={10} fill="#3E2416" />
      <rect x={-500} y={1380} width={2100} height={900} fill="url(#cwPiso)" />
      {Array.from({ length: 12 }).map((_, i) => <line key={i} x1={540 + (i - 6) * 60} y1={1380} x2={540 + (i - 6) * 260} y2={2300} stroke="rgba(0,0,0,.18)" strokeWidth={3} />)}
      {/* janela com a noite (e os fogos) */}
      <rect x={J.x - 22} y={J.y - 22} width={J.w + 44} height={J.h + 44} rx={8} fill="#E8D8B8" />
      <rect x={J.x} y={J.y} width={J.w} height={J.h} fill="url(#cwCeu)" />
      <g clipPath="url(#cwJan)">
        {manha < 0.5 && Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={J.x + ((i * 97) % J.w)} cy={J.y + ((i * 53) % (J.h * 0.6))} r={2 + (i % 3)} fill="#fff" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
        <circle cx={J.x + J.w * 0.72} cy={J.y + 80} r={42} fill={manha > 0.5 ? '#FFF3C4' : '#FFF6D8'} opacity={1 - manha * 0.5} />
        <g transform={`translate(${J.x - 150},${J.y - 160}) scale(0.5)`}><Fogos t={t} ats={fogos} /></g>
        <path d={`M${J.x},${J.y + J.h} L${J.x},${J.y + J.h - 80} Q${J.x + 90},${J.y + J.h - 140} ${J.x + 170},${J.y + J.h - 90} Q${J.x + 260},${J.y + J.h - 150} ${J.x + J.w},${J.y + J.h - 100} L${J.x + J.w},${J.y + J.h} Z`} fill="#123018" />
      </g>
      <rect x={J.x + J.w / 2 - 6} y={J.y} width={12} height={J.h} fill="#E8D8B8" />
      <rect x={J.x} y={J.y + J.h / 2 - 6} width={J.w} height={12} fill="#E8D8B8" />
      {/* cortinas */}
      <path d={`M${J.x - 60},${J.y - 50} Q${J.x + 10},${J.y + 150} ${J.x - 30},${J.y + J.h + 60} L${J.x - 90},${J.y + J.h + 60} L${J.x - 90},${J.y - 50} Z`} fill="#B71C1C" />
      <path d={`M${J.x + J.w + 60},${J.y - 50} Q${J.x + J.w - 10},${J.y + 150} ${J.x + J.w + 30},${J.y + J.h + 60} L${J.x + J.w + 90},${J.y + J.h + 60} L${J.x + J.w + 90},${J.y - 50} Z`} fill="#B71C1C" />
      {/* guirlanda e quadro da coxilha */}
      <g transform="translate(985,560) scale(0.8)">
        <circle r={74} fill="none" stroke="#1F6B3A" strokeWidth={30} />
        {Array.from({ length: 10 }).map((_, i) => <circle key={i} cx={Math.cos(i * 0.63) * 74} cy={Math.sin(i * 0.63) * 74} r={9} fill={LUZ[i % 5]} opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 3 + i))} />)}
        <path d="M-20,66 l20,20 l20,-20 l-6,40 l-14,-14 l-14,14 Z" fill="#C62828" />
      </g>
      {/* varal de luzes no alto */}
      <path d="M-100,470 Q270,560 540,480 Q810,560 1180,470" stroke="#2A2A2A" strokeWidth={4} fill="none" />
      {Array.from({ length: 18 }).map((_, i) => {
        const x = -60 + i * 70, y = 488 + Math.sin((i / 17) * Math.PI * 2) * 34 + 18;
        const c = LUZ[i % 5], o = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.4 + i * 1.3));
        return <g key={i} opacity={o}><circle cx={x} cy={y} r={24} fill={c} opacity={0.3} /><circle cx={x} cy={y} r={10} fill={c} /></g>;
      })}
      <ellipse cx={540} cy={1000} rx={700} ry={500} fill="url(#cwLuz)" />
      {/* pinheirinho no canto */}
      <Pinheirinho t={t} x={95} y={1395} s={0.95} />
      {/* mesa da ceia */}
      <g transform="translate(390,1330) scale(0.74,0.85)">
        <rect x={-330} y={0} width={660} height={22} fill="#5A3A22" />
        <path d="M-345,-6 L345,-6 L360,60 L-360,60 Z" fill="#F4F1EA" />
        <path d="M-360,60 L360,60 L360,74 L-360,74 Z" fill="#C62828" />
        {[-300, 300].map((x) => <rect key={x} x={x - 10} y={74} width={20} height={70} fill="#4A2E1A" />)}
        {/* peru */}
        <ellipse cx={-20} cy={-10} rx={120} ry={18} fill="#ECEFF1" stroke="#B0BEC5" strokeWidth={3} />
        <ellipse cx={-20} cy={-52} rx={88} ry={52} fill="#B5651D" />
        <ellipse cx={-40} cy={-72} rx={40} ry={18} fill="#D2873A" opacity={0.7} />
        {[-70, 30].map((x) => <g key={x}><path d={`M${x},-40 l${x < 0 ? -40 : 40},-30`} stroke="#B5651D" strokeWidth={22} strokeLinecap="round" /><circle cx={x + (x < 0 ? -44 : 44)} cy={-74} r={10} fill="#FFF8E1" /></g>)}
        {/* arroz, farofa, salada, panetone, cuia e térmica */}
        <g transform="translate(-200,-14)"><ellipse rx={62} ry={16} fill="#90A4AE" /><ellipse cy={-12} rx={54} ry={22} fill="#FFF8E1" />{[-20, 0, 18].map((x) => <circle key={x} cx={x} cy={-16} r={4} fill="#6D4C41" />)}</g>
        <g transform="translate(150,-14)"><ellipse rx={56} ry={15} fill="#90A4AE" /><ellipse cy={-10} rx={48} ry={18} fill="#E0B060" /></g>
        <g transform="translate(260,-14)"><ellipse rx={50} ry={14} fill="#90A4AE" /><ellipse cy={-12} rx={42} ry={18} fill="#4CAF50" /><circle cx={-12} cy={-18} r={7} fill="#E53935" /><circle cx={10} cy={-14} r={6} fill="#E53935" /></g>
        <g transform="translate(100,-30)"><path d="M-34,20 L-30,-30 Q0,-56 30,-30 L34,20 Z" fill="#D9A55A" /><path d="M-30,-30 Q0,-56 30,-30" stroke="#8D5A2B" strokeWidth={8} fill="none" /></g>
        <g transform="translate(-290,-20)"><path d="M-18,14 C-24,-10 -20,-30 0,-34 C20,-30 24,-10 18,14 Z" fill="#6D4C41" /><ellipse cy={-32} rx={14} ry={5} fill="#7CB342" /><path d="M4,-34 L14,-60" stroke="#BDBDBD" strokeWidth={5} /></g>
        <g transform="translate(-250,-40)"><rect x={-14} y={-24} width={28} height={60} rx={8} fill="#B0BEC5" /><rect x={-10} y={-34} width={20} height={12} rx={4} fill="#455A64" /></g>
        {[[-120, '#FFD54F'], [210, '#FFD54F']].map(([x], i) => <g key={i} transform={`translate(${x},-10)`}><rect x={-6} y={-40} width={12} height={40} fill="#FFF8E1" /><ellipse cx={0} cy={-50 - Math.sin(t * 9 + i) * 2} rx={6} ry={12} fill="#FFB300" /><circle cy={-50} r={26} fill="#FFD54F" opacity={0.18} /></g>)}
      </g>
      {/* pia (balcão, cuba, torneira) */}
      <g>
        <rect x={640} y={PIA.y - 10} width={240} height={140} fill="#ECEFF1" />
        <rect x={640} y={PIA.y + 18} width={240} height={110} fill="#8D6E63" />
        {[700, 820].map((x) => <rect key={x} x={x - 48} y={PIA.y + 30} width={96} height={86} rx={6} fill="#795548" stroke="#5D4037" strokeWidth={3} />)}
        <rect x={636} y={PIA.y - 18} width={248} height={18} rx={4} fill="#CFD8DC" />
        <path d={`M${PIA.x - 80},${PIA.y - 14} L${PIA.x + 80},${PIA.y - 14} L${PIA.x + 66},${PIA.y + 10} L${PIA.x - 66},${PIA.y + 10} Z`} fill="#90A4AE" />
        <path d={`M${PIA.x + 60},${PIA.y - 18} L${PIA.x + 60},${PIA.y - 120} Q${PIA.x + 60},${PIA.y - 150} ${PIA.x + 30},${PIA.y - 150} L${PIA.x + 10},${PIA.y - 150} L${PIA.x + 10},${PIA.y - 128}`} stroke="#B0BEC5" strokeWidth={14} fill="none" strokeLinecap="round" />
        {/* escorredor */}
        <g transform={`translate(${ESCORREDOR.x},${ESCORREDOR.y - 18})`}><rect x={-60} y={-14} width={120} height={14} rx={4} fill="#B0BEC5" />{[-40, -20, 0, 20, 40].map((x) => <rect key={x} x={x - 2} y={-60} width={4} height={50} fill="#B0BEC5" />)}</g>
      </g>
      {/* lareira de pedra com meias penduradas */}
      <g transform={`translate(${LAREIRA.x},${LAREIRA.y})`}>
        <rect x={-95} y={-1500} width={190} height={1210} fill="#7D6E63" />
        {Array.from({ length: 22 }).map((_, i) => <rect key={i} x={-95 + (i % 2) * 40 + ((i * 37) % 60)} y={-1480 + i * 54} width={70} height={30} rx={8} fill="rgba(0,0,0,.12)" />)}
        <rect x={-150} y={-300} width={300} height={300} fill="#8D7B6E" stroke="#5D4E44" strokeWidth={6} />
        {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={-145 + (i % 4) * 74} y={-292 + Math.floor(i / 4) * 96} width={64} height={86} rx={10} fill="rgba(255,255,255,.06)" stroke="rgba(0,0,0,.2)" strokeWidth={3} />)}
        <rect x={-180} y={-322} width={360} height={30} rx={6} fill="#5D4037" />
        <path d="M-90,0 L-90,-170 Q0,-230 90,-170 L90,0 Z" fill="#1A0F0A" />
        {fogo > 0 && (
          <g opacity={fogo}>
            <circle cx={0} cy={-40} r={110} fill="#FF9800" opacity={0.18 + 0.05 * Math.sin(t * 11)} />
            {[-40, 0, 40].map((x, i) => (
              <path key={i} d={`M${x - 30},-14 C${x - 34},${-70 - 14 * Math.sin(t * 9 + i)} ${x - 6},${-90 - 20 * Math.sin(t * 7 + i)} ${x},${-120 - 24 * Math.abs(Math.sin(t * 8 + i))} C${x + 8},${-80} ${x + 34},${-60} ${x + 30},-14 Z`} fill={i === 1 ? '#FFC107' : '#FF7043'} />
            ))}
            <rect x={-70} y={-22} width={140} height={16} rx={8} fill="#5D4037" />
          </g>
        )}
        {/* meias */}
        {[[-120, '#C62828'], [-40, '#2E7D32'], [40, '#1565C0'], [120, '#C62828']].map(([x, c], i) => (
          <g key={i} transform={`translate(${x},-292) rotate(${Math.sin(t * 1.5 + i) * 3})`}>
            <path d="M-16,0 L16,0 L16,70 Q16,92 -8,92 L-34,92 Q-44,80 -30,70 L-16,62 Z" fill={c as string} />
            <rect x={-20} y={-4} width={40} height={18} rx={6} fill="#FAFAFA" />
          </g>
        ))}
        <g transform="translate(-110,-352)"><rect x={-8} y={-30} width={16} height={30} fill="#FFF8E1" /><ellipse cy={-38} rx={6} ry={11} fill="#FFB300" /></g>
        <g transform="translate(110,-352)"><rect x={-8} y={-30} width={16} height={30} fill="#FFF8E1" /><ellipse cy={-38} rx={6} ry={11} fill="#FFB300" /></g>
      </g>
    </g>
  );
};
