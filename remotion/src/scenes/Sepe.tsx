import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { Sepia } from './Causo';

/* #024 · Domingo de Causo: O Lunar de Sepé. Quadros em sépia (caixa 1000x1000 centrada em 0,0).
   Tom respeitoso: o menino guarani é uma silhueta simples; a morte só é dita (a lua apaga). */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#3B2614';
const OURO = '#FFC94A';

const Lua: React.FC<{ x: number; y: number; r: number; brilho: number }> = ({ x, y, r, brilho }) => (
  <g transform={`translate(${x},${y})`}>
    <circle r={r * 5} fill={OURO} opacity={0.18 * brilho} />
    <circle r={r * 2.6} fill={OURO} opacity={0.28 * brilho} />
    <path d={`M${r * 0.2},${-r} A${r},${r} 0 1 0 ${r * 0.2},${r} A${r * 0.78},${r * 0.78} 0 1 1 ${r * 0.2},${-r} Z`} fill={brilho > 0.05 ? '#FFE7A0' : '#7A6A50'} opacity={0.35 + 0.65 * brilho} />
  </g>
);
const Etiqueta: React.FC<{ t: number; at: number; y: number; txt: string; sub?: string; w?: number }> = ({ t, at, y, txt, sub, w = 640 }) => (
  <g transform={`translate(0,${y}) scale(${pop(t, at, 0.3)})`}>
    <rect x={-w / 2} y={-56} width={w} height={sub ? 140 : 100} rx={24} fill={TINTA} stroke={MUST} strokeWidth={5} />
    <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={46} fill="#fff">{txt}</text>
    {sub && <text x={0} y={62} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={28} fill={MUST}>{sub}</text>}
  </g>
);

/* o menino guarani com o lunar na testa (perfil em silhueta) */
export const StageMeninoLunar: React.FC<{ t: number; a: number; nomeT: number }> = ({ t, a, nomeT }) => {
  const k = easeOut(clamp((t - a - 0.2) / 0.7));
  const b = 0.75 + 0.25 * Math.sin(t * 4);
  return (
    <Sepia>
      <path d="M-500,250 Q-200,200 0,230 T500,215 L500,500 L-500,500 Z" fill="#B89A6A" />
      <g transform={`translate(-40,${lerp(80, 40, k)})`} opacity={k}>
        {/* cabeça e ombros de perfil, olhando pra direita */}
        <path d="M-210,420 Q-200,250 -90,200 L-60,120 Q-150,90 -150,-40 Q-150,-200 0,-220 Q150,-220 170,-80 L200,-40 L170,-20 L180,30 L160,40 L165,80 Q150,110 80,110 L70,180 Q200,230 230,420 Z" fill={TINTA} />
        {/* cabelo liso caindo até os ombros */}
        <path d="M-150,-40 Q-160,-210 10,-225 Q120,-225 160,-130 Q60,-160 -40,-120 Q-90,-40 -60,120 Q-160,80 -150,-40 Z" fill="#1E120A" />
      </g>
      {/* o lunar na testa, brilhando */}
      <g opacity={k}><Lua x={120} y={-150} r={22} brilho={b} /></g>
      <Etiqueta t={t} at={nomeT} y={-380} txt="SEPÉ TIARAJU" sub="MISSÕES · SÉCULO XVIII" />
    </Sepia>
  );
};

/* o lunar brilhando no escuro e os guerreiros seguindo a luz */
export const StageLuzGuia: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = clamp((t - a - 0.2) / 0.8);
  const andar = (t - a) * 30;
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#0F0A07" />
      <Lua x={0} y={-230} r={60} brilho={k * (0.8 + 0.2 * Math.sin(t * 5))} />
      <path d={`M-500,250 Q-200,170 0,200 T500,180 L500,500 L-500,500 Z`} fill="#1A120C" />
      {/* raio de luz no campo */}
      <path d="M-40,-200 L-260,260 L260,260 L40,-200 Z" fill={OURO} opacity={0.08 * k} />
      {Array.from({ length: 6 }).map((_, i) => {
        const x = -420 + i * 150 + (andar % 150), y = 230 - i * 4;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${0.9 - i * 0.05})`} fill="#000" opacity={0.85 * k}>
            <circle cx={0} cy={-120} r={18} />
            <path d="M-20,-100 L20,-100 L26,-30 L-26,-30 Z" />
            <rect x={-20} y={-32} width={14} height={50} transform={`rotate(${Math.sin(t * 6 + i) * 14} -13 -32)`} />
            <rect x={6} y={-32} width={14} height={50} transform={`rotate(${-Math.sin(t * 6 + i) * 14} 13 -32)`} />
          </g>
        );
      })}
    </Sepia>
  );
};

/* mapa simples: o acordo entre Espanha e Portugal risca uma linha nas terras dos guaranis */
export const StageTratado: React.FC<{ t: number; a: number; linhaT: number }> = ({ t, a, linhaT }) => {
  const k = easeInOut(clamp((t - linhaT) / 1.1));
  return (
    <Sepia>
      <path d="M-360,-260 Q-200,-330 40,-300 Q260,-280 330,-120 Q380,40 250,200 Q120,330 -80,320 Q-300,300 -380,120 Q-430,-80 -360,-260 Z" fill="#D9C08E" stroke={TINTA} strokeWidth={6} />
      <path d="M-300,-200 Q-150,-60 -60,40 Q30,140 160,260" fill="none" stroke="#5B7A9A" strokeWidth={10} strokeLinecap="round" />
      {[[-200, -120], [-90, -40], [20, 60], [-180, 80], [120, -100], [-40, 200], [200, 120]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y})`}><path d="M-16,10 L0,-16 L16,10 Z" fill={TINTA} /><rect x={-4} y={-30} width={8} height={16} fill={TINTA} /></g>
      ))}
      <text x={-250} y={-370} fontFamily={F} fontWeight={900} fontSize={40} fill="#B23A2A">ESPANHA</text>
      <text x={250} y={-370} textAnchor="end" fontFamily={F} fontWeight={900} fontSize={40} fill="#2A5A8A">PORTUGAL</text>
      <path d={`M-380,-300 L${lerp(-380, 360, k)},${lerp(-300, 330, k)}`} stroke="#B71C1C" strokeWidth={12} strokeDasharray="34 18" strokeLinecap="round" />
      <Etiqueta t={t} at={linhaT + 0.4} y={400} txt="TRATADO DE MADRI · 1750" w={700} />
    </Sepia>
  );
};

/* a frase atribuída a Sepé, em letras grandes */
export const StageTerraDono: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const k = pop(t, a + 0.15, 0.3);
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#1A110A" />
      <g transform={`scale(${k}) rotate(-3)`} textAnchor="middle" fontFamily={F} fontWeight={900}>
        <text y={-110} fontSize={120} fill="#fff">"ESTA</text>
        <text y={20} fontSize={120} fill="#fff">TERRA TEM</text>
        <text y={160} fontSize={150} fill={OURO}>DONO!"</text>
      </g>
      <text x={0} y={380} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={30} fill="#C9B08A" opacity={clamp((t - a - 0.6) / 0.4)}>frase atribuída a Sepé Tiaraju</text>
    </Sepia>
  );
};

/* trecho sóbrio: o lunar apaga devagar */
export const StageApagou: React.FC<{ t: number; a: number; apagaT: number }> = ({ t, a, apagaT }) => {
  const b = 1 - clamp((t - apagaT) / 1.4);
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#0B0806" />
      <path d="M-500,220 Q-150,180 0,200 T500,190 L500,500 L-500,500 Z" fill="#140E09" />
      <Lua x={0} y={-60} r={70} brilho={b * (0.85 + 0.15 * Math.sin(t * 2))} />
      <text x={0} y={380} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={34} fill="#8A7A60" opacity={clamp((t - a - 0.4) / 0.6)}>7 DE FEVEREIRO DE 1756</text>
    </Sepia>
  );
};

/* virada: a lua sobe e vira as estrelas do Cruzeiro do Sul */
export const StageCeu: React.FC<{ t: number; a: number; sobeT: number }> = ({ t, a, sobeT }) => {
  const s = easeInOut(clamp((t - sobeT) / 1.4));
  const ESTR: [number, number, number][] = [[20, -300, 16], [-10, 120, 20], [-170, -110, 15], [180, -140, 12], [90, -20, 8]];
  return (
    <Sepia escuro>
      <rect x={-500} y={-500} width={1000} height={1000} fill="#070A1A" />
      {Array.from({ length: 50 }).map((_, i) => <circle key={i} cx={-470 + ((i * 131) % 940)} cy={-470 + ((i * 71) % 700)} r={2 + (i % 2)} fill="#fff" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
      <path d="M-500,320 Q-150,280 0,300 T500,290 L500,500 L-500,500 Z" fill="#0E0B08" />
      <g opacity={1 - s}><Lua x={0} y={lerp(260, -80, s)} r={60} brilho={1} /></g>
      {ESTR.map(([x, y, r], i) => {
        const k = clamp(s * 5 - i * 0.8);
        return (
          <g key={i} opacity={k}>
            <circle cx={x} cy={y} r={r * 6} fill={OURO} opacity={0.25} />
            <circle cx={x} cy={y} r={r} fill="#FFE7A0" />
            <path d={`M${x - r * 2.5},${y} L${x + r * 2.5},${y} M${x},${y - r * 2.5} L${x},${y + r * 2.5}`} stroke="#fff" strokeWidth={3} />
          </g>
        );
      })}
      <g opacity={clamp(s * 2 - 1)}>
        <path d="M20,-300 L-10,120 M-170,-110 L180,-140" stroke={OURO} strokeWidth={3} strokeDasharray="10 12" opacity={0.6} />
      </g>
    </Sepia>
  );
};

/* o livro do poema e o Herói da Pátria */
export const StageLivroSepe: React.FC<{ t: number; a: number; heroiT: number }> = ({ t, a, heroiT }) => {
  const k = easeOut(clamp((t - a - 0.2) / 0.8));
  return (
    <Sepia>
      <g transform={`translate(0,${lerp(60, -30, k)}) rotate(${lerp(-8, -3, k)})`} opacity={k}>
        <rect x={-250} y={-320} width={500} height={600} rx={18} fill="#6B3A1E" stroke={TINTA} strokeWidth={8} />
        <rect x={-220} y={-290} width={440} height={540} rx={10} fill="none" stroke="#C9A24A" strokeWidth={5} />
        <text x={0} y={-150} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#E9C46A">O LUNAR</text>
        <text x={0} y={-80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#E9C46A">DE SEPÉ</text>
        <Lua x={0} y={40} r={40} brilho={0.9} />
        <text x={0} y={190} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={28} fill="#E9C46A">J. SIMÕES LOPES NETO</text>
      </g>
      <Etiqueta t={t} at={heroiT} y={390} txt="HERÓI DA PÁTRIA" sub="LIVRO DOS HERÓIS · LEI DE 2009" w={620} />
    </Sepia>
  );
};
