import React from 'react';
import { MUST, clamp, easeOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* #018 · O peixe que "cai das nuvens" (peixes-anuais do Pampa).
   Cenário novo: BanhadoWorld, um charco no meio do campo, de manhã.
   Props: chuva (nuvem + pingos), agua (charco enchendo), peixes (peixinhos na água), lavoura (charco drenado), sobrio. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';

/* peixinho anual: macho colorido (azul com listras) ou fêmea parda */
export const Peixe: React.FC<{ macho?: boolean; cinza?: boolean }> = ({ macho = true, cinza = false }) => {
  const corpo = cinza ? '#A9A9A9' : macho ? '#3C6FB8' : '#B08A5A';
  const barra = cinza ? '#8A8A8A' : macho ? '#9FD3F2' : '#7A5A3A';
  const nad = cinza ? '#999' : macho ? '#E8792B' : '#C9A57A';
  return (
    <g>
      <path d="M40,0 L78,-28 L70,0 L78,28 Z" fill={nad} />
      <path d="M-10,-20 Q10,-44 34,-18 Z" fill={nad} />
      <path d="M-10,20 Q10,40 30,18 Z" fill={nad} />
      <ellipse cx={0} cy={0} rx={52} ry={24} fill={corpo} />
      {[-22, -8, 6, 20].map((x, i) => <path key={i} d={`M${x},-20 Q${x + 4},0 ${x},20`} stroke={barra} strokeWidth={4} fill="none" opacity={0.8} />)}
      <circle cx={-34} cy={-5} r={7} fill="#fff" />
      <circle cx={-35} cy={-5} r={4} fill="#111" />
      <path d="M-52,4 q6,4 10,0" stroke="#111" strokeWidth={2} fill="none" />
    </g>
  );
};

const Mourao: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-12} y={-150} width={24} height={150} fill="#6B4E36" />
    {/* quero-quero */}
    <g transform={`translate(0,-150) rotate(${Math.sin(t * 1.3) * 4})`}>
      <ellipse cx={0} cy={-26} rx={30} ry={20} fill="#B8B4A8" />
      <path d="M-30,-26 L-58,-16 L-30,-18 Z" fill="#2A2A2A" />
      <circle cx={22} cy={-48} r={14} fill="#B8B4A8" />
      <path d="M18,-62 L4,-78" stroke="#2A2A2A" strokeWidth={4} />
      <path d="M8,-28 Q0,-16 -14,-22" stroke="#2A2A2A" strokeWidth={10} fill="none" />
      <circle cx={26} cy={-50} r={3} fill="#C62828" />
      <path d="M34,-48 L50,-44 L34,-42 Z" fill="#E88" />
      <path d="M-6,-6 L-8,2 M6,-6 L8,2" stroke="#E88" strokeWidth={3} />
    </g>
  </g>
);

/* ---------- cenário ---------- */
export const BanhadoWorld: React.FC<{ t: number; chuva: number; agua: number; peixes: number; lavoura?: number; sobrio?: number; cava?: number; pulo?: number; chovePeixe?: number; w?: number; h?: number }> = ({
  t, chuva, agua, peixes, lavoura = 0, sobrio = 0, cava = 0, pulo = -1, chovePeixe = 0, w = 1080, h = 1920,
}) => {
  const hz = h * 0.62;
  const CX = 560, CY = hz + 520, RX = 270, RY = 70; // charco
  const nuvem = easeOut(clamp(chuva * 1.4));
  return (
    <g>
      <defs>
        <linearGradient id="bhCeu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4D9ED9" />
          <stop offset="0.7" stopColor="#A9D6F0" />
          <stop offset="1" stopColor="#E7F2E0" />
        </linearGradient>
        <linearGradient id="bhCeuChuva" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4B5563" />
          <stop offset="1" stopColor="#9AA5AE" />
        </linearGradient>
        <radialGradient id="bhSol" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFFBE0" />
          <stop offset="0.35" stopColor="#FFE58A" stopOpacity={0.6} />
          <stop offset="1" stopColor="#FFE58A" stopOpacity={0} />
        </radialGradient>
        <clipPath id="bhCharco"><ellipse cx={CX} cy={CY} rx={RX} ry={RY} /></clipPath>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={hz + 760} fill="url(#bhCeu)" />
      <rect x={-700} y={-700} width={w + 1400} height={hz + 760} fill="url(#bhCeuChuva)" opacity={0.85 * nuvem} />
      <g opacity={1 - nuvem}>
        <circle cx={w * 0.8} cy={h * 0.17} r={260} fill="url(#bhSol)" />
        <circle cx={w * 0.8} cy={h * 0.17} r={64} fill="#FFF3B0" />
      </g>
      {/* nuvens brancas (seco) e a nuvem escura que chega */}
      {[[w * 0.15, h * 0.12], [w * 0.55, h * 0.22], [w * 1.05, h * 0.08]].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx + Math.sin(t * 0.12 + i) * 40},${cy})`} opacity={0.9 * (1 - nuvem)}>
          <ellipse cx={0} cy={0} rx={130} ry={36} fill="#fff" />
          <ellipse cx={-50} cy={-24} rx={60} ry={40} fill="#fff" />
          <ellipse cx={40} cy={-30} rx={70} ry={46} fill="#fff" />
        </g>
      ))}
      <g transform={`translate(${lerp(1500, 0, nuvem)},0)`} opacity={nuvem}>
        {[[200, 260, 1.2], [620, 200, 1.4], [980, 300, 1.1], [-150, 330, 1.0]].map(([cx, cy, s], i) => (
          <g key={i} transform={`translate(${cx + Math.sin(t * 0.3 + i) * 15},${cy}) scale(${s})`}>
            <ellipse cx={0} cy={0} rx={260} ry={70} fill="#5B6470" />
            <ellipse cx={-90} cy={-50} rx={130} ry={85} fill="#66707C" />
            <ellipse cx={80} cy={-60} rx={150} ry={95} fill="#5B6470" />
          </g>
        ))}
      </g>
      {/* coxilhas ao fundo */}
      <path d={`M-700,${hz - 10} Q${w * 0.2},${hz - 110} ${w * 0.5},${hz - 40} T${w + 700},${hz - 70} L${w + 700},${hz + 60} L-700,${hz + 60} Z`} fill="#8FA86A" />
      <path d={`M-700,${hz + 30} Q${w * 0.35},${hz - 30} ${w * 0.7},${hz + 20} T${w + 700},${hz + 10} L${w + 700},${hz + 120} L-700,${hz + 120} Z`} fill="#A3B86E" />
      {/* umbu solitário e gado longe */}
      <g transform={`translate(${w * 0.12},${hz + 30})`}>
        <path d="M-30,0 Q-40,-60 -14,-110 L14,-110 Q40,-60 30,0 Z" fill="#5A4030" />
        <circle cx={0} cy={-170} r={90} fill="#4F7A3E" />
        <circle cx={-80} cy={-130} r={60} fill="#5E8A48" />
        <circle cx={80} cy={-135} r={64} fill="#5E8A48" />
      </g>
      {[[w * 0.6, hz + 10], [w * 0.68, hz + 16]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y}) scale(${i ? -0.5 : 0.5},0.5)`}>
          <ellipse cx={0} cy={-30} rx={44} ry={22} fill="#5A3A22" />
          <rect x={-34} y={-14} width={8} height={24} fill="#5A3A22" /><rect x={26} y={-14} width={8} height={24} fill="#5A3A22" />
          <circle cx={46} cy={-40} r={14} fill="#5A3A22" />
        </g>
      ))}
      {/* campo da frente: capim amarelado no seco, verde com a chuva */}
      <rect x={-700} y={hz + 110} width={w + 1400} height={h - hz + 700} fill="#C2B46A" />
      <rect x={-700} y={hz + 110} width={w + 1400} height={h - hz + 700} fill="#7FA556" opacity={clamp(agua * 0.9)} />
      {Array.from({ length: 40 }).map((_, i) => {
        const gx = ((i * 233.3) % (w + 200)) - 100, gy = hz + 150 + ((i * 91.7) % (h - hz - 150));
        if (Math.abs(gx - CX) < RX + 20 && Math.abs(gy - CY) < RY + 30) return null;
        const sw = Math.sin(t * 2 + i) * 3;
        return <path key={i} d={`M${gx},${gy} l${-8 + sw},-24 M${gx},${gy} l${2 + sw},-28 M${gx},${gy} l${10 + sw},-22`} stroke={agua > 0.5 ? '#4E7432' : '#9A8A44'} strokeWidth={4} strokeLinecap="round" />;
      })}
      <Mourao x={w * 0.07} y={hz + 300} t={t} />
      <path d={`M${w * 0.07 - 12},${hz + 210} L${w + 700},${hz + 180}`} stroke="#6B4E36" strokeWidth={3} opacity={0.6} />
      {/* o charco */}
      <ellipse cx={CX} cy={CY + 6} rx={RX + 18} ry={RY + 10} fill="#7A6142" />
      <g clipPath="url(#bhCharco)">
        <rect x={CX - RX} y={CY - RY} width={RX * 2} height={RY * 2} fill="#A88A5E" />
        {/* rachaduras do barro seco */}
        {[[-200, -20, -120, 10, -60, -30], [-40, 30, 40, -10, 120, 20], [100, -40, 160, 0, 230, -20], [-150, 40, -60, 20, 10, 50], [-240, 10, -200, -40]].map((p, i) => (
          <polyline key={i} points={p.map((v, j) => (j % 2 ? CY + v : CX + v)).map((v, j, arr) => (j % 2 ? null : `${v},${arr[j + 1]}`)).filter(Boolean).join(' ')} fill="none" stroke="#5E4830" strokeWidth={4} />
        ))}
        {/* água subindo */}
        <rect x={CX - RX} y={CY + RY - RY * 2 * agua} width={RX * 2} height={RY * 2 * agua + 4} fill="#5C8FB0" opacity={0.92} />
        {agua > 0.2 && [0, 1, 2].map((i) => {
          const r = ((t * 0.7 + i / 3) % 1);
          return <ellipse key={i} cx={CX - 120 + i * 110} cy={CY + 10} rx={20 + r * 60} ry={(20 + r * 60) * 0.25} fill="none" stroke="#CFE6F2" strokeWidth={3} opacity={(1 - r) * agua * chuva} />;
        })}
        {agua > 0.5 && <ellipse cx={CX - 60} cy={CY - 30} rx={120} ry={10} fill="#BFE0F0" opacity={0.4 * agua} />}
        {/* peixinhos: machos coloridos, fêmeas pardas */}
        {peixes > 0 && [[-170, 20, 1], [-60, -20, 0], [40, 30, 1], [150, -10, 0], [210, 30, 1], [-120, -40, 1]].map(([dx, dy, m], i) => {
          const on = clamp(peixes * 6 - i);
          const nx = CX + dx + Math.sin(t * 1.2 + i * 2) * 30;
          const dir = Math.cos(t * 1.2 + i * 2) > 0 ? -1 : 1;
          return <g key={i} transform={`translate(${nx},${CY + dy + Math.sin(t * 3 + i) * 4}) scale(${0.42 * on * dir},${0.42 * on})`} opacity={0.85}><Peixe macho={!!m} /></g>;
        })}
        {/* drenado: vira lavoura (sulcos) */}
        {lavoura > 0 && (
          <g opacity={lavoura}>
            <rect x={CX - RX} y={CY - RY} width={RX * 2} height={RY * 2} fill="#6E5636" />
            {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={CX - RX} y={CY - RY + 6 + i * 16} width={RX * 2} height={6} fill="#4E3C24" />)}
            {Array.from({ length: 24 }).map((_, i) => <path key={i} d={`M${CX - RX + 20 + i * 22},${CY - RY + 20 + (i % 8) * 16} l-4,-12 M${CX - RX + 20 + i * 22},${CY - RY + 20 + (i % 8) * 16} l4,-12`} stroke="#8DBB5A" strokeWidth={3} />)}
          </g>
        )}
      </g>
      {/* peixinho que pula do charco (susto do Cusco) */}
      {pulo >= 0 && pulo <= 1 && (
        <g transform={`translate(${CX + 150 + pulo * 140},${CY - Math.sin(Math.PI * pulo) * 220}) rotate(${-40 + pulo * 80}) scale(0.55)`}><Peixe /></g>
      )}
      {pulo >= 0 && pulo <= 1.4 && [0, 1, 2, 3].map((i) => <circle key={i} cx={CX + 150 + (i - 1.5) * 26 * pulo} cy={CY - 20 - Math.sin(Math.PI * clamp(pulo)) * 60 * (i % 2 ? 1 : 0.6)} r={7} fill="#CFE6F2" opacity={1 - clamp(pulo / 1.4)} />)}
      {/* terra voando quando o Cusco cava */}
      {cava > 0 && Array.from({ length: 6 }).map((_, i) => {
        const l = (t * 2.2 + i / 6) % 1;
        return <circle key={i} cx={CX + 120 + l * (i % 2 ? 90 : 150)} cy={CY - 20 - Math.sin(Math.PI * l) * 110} r={8 + (i % 3) * 3} fill="#7A6142" opacity={cava * (1 - l)} />;
      })}
      {/* abertura: chuva de peixe (a "lenda" que dá o nome) */}
      {chovePeixe > 0.02 && Array.from({ length: 16 }).map((_, i) => {
        const x = ((i * 173.3) % (w + 100)) - 50;
        const y0 = (i * 397.1) % (h + 400);
        const y = ((y0 + t * 1300) % (h + 400)) - 300;
        const rot = Math.sin(t * 6 + i) * 35 + 70;
        return <g key={i} transform={`translate(${x},${y}) rotate(${rot}) scale(${0.85 + (i % 3) * 0.2})`} opacity={chovePeixe}><Peixe macho={i % 3 !== 1} /></g>;
      })}
      {/* pingos */}
      {chuva > 0.05 && Array.from({ length: 90 }).map((_, i) => {
        const x = ((i * 137.7) % (w + 400)) - 200;
        const y0 = (i * 211.3) % (h + 300);
        const y = ((y0 + t * 1700) % (h + 300)) - 300;
        return <path key={i} d={`M${x},${y} l-10,46`} stroke="#DCE8F2" strokeWidth={3} opacity={0.6 * chuva} />;
      })}
      <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#FFE9A0" opacity={0.06 * (1 - nuvem) * (1 - sobrio)} />
      <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#2A3A55" opacity={0.4 * sobrio} />
    </g>
  );
};

/* ---------- quadros ---------- */
const Faixa: React.FC<{ t: number; at: number; y?: number; texto: string; cor?: string; w?: number }> = ({ t, at, y = -400, texto, cor = TINTA, w = 860 }) => (
  <g transform={`translate(0,${y}) scale(${pop(t, at, 0.3)})`} opacity={t >= at ? 1 : 0}>
    <rect x={-w / 2} y={-54} width={w} height={100} rx={24} fill={cor} stroke={MUST} strokeWidth={6} />
    <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={texto.length > 26 ? 36 : 44} fill="#fff">{texto}</text>
  </g>
);

/* fala 3: o peixinho e o nome antigo "peixe-das-nuvens" */
export const StagePeixeNuvem: React.FC<{ t: number; a: number; nuvemT: number }> = ({ t, a, nuvemT }) => {
  const k = easeOut(clamp((t - a - 0.2) / 0.5));
  const n = easeOut(clamp((t - nuvemT) / 0.5));
  return (
    <StageFrame fill="#E6F2FA">
      <Faixa t={t} at={a} texto="🐟 PEIXES-ANUAIS DO PAMPA" />
      <g transform={`translate(-170,${-30 + Math.sin(t * 2.5) * 10}) scale(${1.8 * k})`}><Peixe /></g>
      <g transform={`translate(190,${40 + Math.sin(t * 2.5 + 1) * 10}) scale(${-1.5 * k},${1.5 * k})`}><Peixe macho={false} /></g>
      <text x={-170} y={90} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={28} fill={TINTA} opacity={k}>macho</text>
      <text x={190} y={140} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={28} fill={TINTA} opacity={k}>fêmea</text>
      {t >= nuvemT && (
        <g transform={`translate(0,${300 - (1 - n) * 40}) scale(${pop(t, nuvemT, 0.3)})`}>
          <ellipse cx={0} cy={0} rx={380} ry={90} fill="#fff" stroke={TINTA} strokeWidth={5} />
          <circle cx={-200} cy={-60} r={70} fill="#fff" />
          <circle cx={150} cy={-70} r={80} fill="#fff" />
          <ellipse cx={0} cy={0} rx={370} ry={80} fill="#fff" />
          <text x={0} y={-8} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={28} fill="#5A6A7A">o povo antigo chamava de</text>
          <text x={0} y={44} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill="#2E5A8A">☁️ PEIXE-DAS-NUVENS</text>
        </g>
      )}
    </StageFrame>
  );
};

/* fala 7 (métrica 1): o ciclo, com o corte do barro e os ovinhos esperando */
export const MetricCiclo: React.FC<{ t: number; a: number; marcas: number[] }> = ({ t, a, marcas }) => {
  const passos: [string, string][] = [['🐟', 'PEIXES'], ['🥚', 'OVOS NO BARRO'], ['☀️', 'SECA'], ['🌧️', 'CHUVA']];
  const pos = [[0, -230], [250, 0], [0, 230], [-250, 0]];
  const ativo = marcas.filter((m) => t >= m).length - 1;
  const gira = (t - a) * 40;
  return (
    <StageFrame fill="#FFF4DC">
      <Faixa t={t} at={a} texto="🔄 O CICLO DO PEIXE-DAS-NUVENS" />
      <g transform="translate(0,40)">
        <circle cx={0} cy={0} r={230} fill="none" stroke="#D8CCB4" strokeWidth={14} strokeDasharray="30 22" transform={`rotate(${gira})`} />
        {/* corte do barro no meio, com os ovos */}
        <g>
          <rect x={-120} y={-30} width={240} height={110} rx={16} fill="#8A6A44" />
          <rect x={-120} y={-30} width={240} height={30} rx={10} fill={ativo === 0 || ativo === 3 ? '#5C8FB0' : '#B89A6A'} />
          {[[-70, 30], [-20, 50], [30, 28], [75, 52], [0, 10]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y + Math.sin(t * 2 + i) * 2} rx={11} ry={9} fill="#F4E6C0" stroke="#6B4E30" strokeWidth={2} />)}
          <text x={0} y={-44} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={22} fill="#6B4E30">corte do barro</text>
        </g>
        {passos.map(([e, txt], i) => {
          const on = i <= ativo && t >= marcas[0];
          const k = on ? pop(t, marcas[i], 0.3) : 0.85;
          return (
            <g key={i} transform={`translate(${pos[i][0]},${pos[i][1]}) scale(${k})`}>
              <circle cx={0} cy={0} r={76} fill={i === ativo ? MUST : on ? '#fff' : '#EFE6D2'} stroke={TINTA} strokeWidth={6} />
              <text x={0} y={18} textAnchor="middle" fontFamily={F} fontSize={62} opacity={on ? 1 : 0.35}>{e}</text>
              <text x={0} y={i === 0 ? -94 : 112} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={on ? TINTA : '#B8AA90'}>{txt}</text>
            </g>
          );
        })}
      </g>
      <text x={0} y={455} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={24} fill="#7A6A55">Fonte: ICMBio, PAN Rivulídeos</text>
    </StageFrame>
  );
};

/* fala 11 (métrica 2): régua de 3 a 15 cm, o peixe crescendo; na palavra "bagual", o nome científico */
export const MetricRegua: React.FC<{ t: number; a: number; tresT: number; quinzeT: number; bagualT: number }> = ({ t, a, tresT, quinzeT, bagualT }) => {
  const g = easeOut(clamp((t - tresT) / Math.max(0.4, quinzeT - tresT + 0.3)));
  const cm = lerp(3, 15, g);
  const L = 760; // régua 0..16 cm
  const x0 = -L / 2;
  const px = (c: number) => x0 + (c / 16) * L;
  return (
    <StageFrame fill="#E6F2FA">
      <Faixa t={t} at={a} texto="📏 DO TAMANHO DE…" />
      <g transform="translate(0,-60)">
        <g transform={`translate(${px(cm) / 2 + x0 / 2},-40) scale(${(cm / 16) * L / 130})`}><Peixe /></g>
      </g>
      <g transform="translate(0,60)">
        <rect x={x0 - 20} y={0} width={L + 40} height={90} rx={12} fill="#F7D27A" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 17 }).map((_, c) => (
          <g key={c}>
            <rect x={px(c) - 2} y={0} width={4} height={c % 5 === 0 ? 46 : 30} fill={TINTA} />
            {[0, 3, 5, 10, 15].includes(c) && <text x={px(c)} y={78} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={24} fill={TINTA}>{c}</text>}
          </g>
        ))}
        <rect x={px(3)} y={-14} width={Math.max(0, px(cm) - px(3))} height={10} rx={5} fill="#3C6FB8" opacity={t >= tresT ? 1 : 0} />
      </g>
      <text x={0} y={250} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={88} fill={TINTA} opacity={t >= tresT ? 1 : 0}>{t >= tresT ? `${Math.round(cm)} cm` : ''}</text>
      {t >= quinzeT + 0.3 && t < bagualT && <text x={0} y={300} textAnchor="middle" fontFamily={F} fontWeight={700} fontSize={28} fill="#5A6A7A">de 3 a 15 cm, conforme a espécie</text>}
      {t >= bagualT && (
        <g transform={`translate(0,380) rotate(${(1 - clamp((t - bagualT) / 0.4)) * -360}) scale(${pop(t, bagualT, 0.35)})`}>
          <rect x={-330} y={-48} width={660} height={84} rx={42} fill={MUST} stroke={TINTA} strokeWidth={6} />
          <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontStyle="italic" fontSize={42} fill={TINTA}>Austrolebias bagual</text>
        </g>
      )}
      <text x={0} y={470} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={22} fill="#7A6A55">Fontes: Agência Brasil (2014 e 2023)</text>
    </StageFrame>
  );
};

/* fala 13 (métrica 3): 40 espécies, 27 ficam cinza uma a uma */
export const MetricAmeacadas: React.FC<{ t: number; a: number; q40: number; q27: number; fim: number }> = ({ t, a, q40, q27, fim }) => {
  const shown = clamp((t - q40 + 0.4) / 0.8);
  const gray = Math.round(27 * clamp((t - q27) / Math.max(0.6, fim - q27)));
  return (
    <StageFrame fill="#EEF1F4">
      <Faixa t={t} at={a} texto="🐟 ESPÉCIES NO RIO GRANDE DO SUL" cor="#33414F" />
      {Array.from({ length: 40 }).map((_, i) => {
        const col = i % 8, row = Math.floor(i / 8);
        const on = clamp(shown * 40 - i);
        const cinza = i < gray;
        return (
          <g key={i} transform={`translate(${-385 + col * 110},${-250 + row * 95}) scale(${0.72 * on})`}>
            <Peixe macho={i % 3 !== 2} cinza={cinza} />
          </g>
        );
      })}
      <g transform="translate(0,290)">
        <text x={-170} y={20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#33414F" opacity={shown}>40</text>
        <text x={-170} y={64} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={26} fill="#33414F" opacity={shown}>espécies</text>
        {t >= q27 && <>
          <text x={170} y={20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#B03A2E">{gray}</text>
          <text x={170} y={64} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={26} fill="#B03A2E">ameaçadas de extinção</text>
        </>}
      </g>
      <text x={0} y={460} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={24} fill="#6A7480">Fonte: ICMBio, 2024</text>
    </StageFrame>
  );
};
