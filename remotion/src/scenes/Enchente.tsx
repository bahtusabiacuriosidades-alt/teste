import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* #010 · Porto Alegre e o sistema contra enchentes. Quadros em caixa 1000x1000 centrada em 0,0.
   Tom sóbrio: sem humor nos quadros de 2024. Só números com fonte (ver roteiro-video-10-poa-enchente.md). */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1E1B18';
const AGUA = '#4F86B8';
const AGUA_E = '#2F5F8C';
const RED = '#C62828';
const GREEN = '#2E7D32';

const Fonte: React.FC<{ text: string }> = ({ text }) => (
  <text x={-470} y={472} fontFamily={F} fontWeight={700} fontSize={22} fill="rgba(20,16,12,.75)">{text}</text>
);
const Ondas: React.FC<{ t: number; y: number; w?: number; c?: string }> = ({ t, y, w = 1000, c = 'rgba(255,255,255,.35)' }) => (
  <g>
    {Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M${-w / 2 + ((i * 137 + t * 40) % w)},${y + 18 + (i % 3) * 30} q30,-10 60,0 t60,0`} stroke={c} strokeWidth={5} fill="none" strokeLinecap="round" />
    ))}
  </g>
);

/* ---------- 1941: o Centro debaixo d'água (ilustração, sem foto) ---------- */
export const Stage1941: React.FC<{ t: number; a: number; guaibaT: number }> = ({ t, a, guaibaT }) => {
  const k = easeInOut(clamp((t - a - 0.4) / 2.5));
  const nivel = lerp(330, 60, k);
  return (
    <StageFrame fill="#D9D2C3">
      {/* céu cinza de época */}
      <rect x={-500} y={-500} width={1000} height={600} fill="#BFB8AA" />
      {/* sobrados antigos */}
      {[[-430, 170, 300], [-250, 150, 360], [-80, 190, 280], [100, 160, 340], [280, 180, 300], [440, 150, 260]].map(([x, w, h], i) => (
        <g key={i} transform={`translate(${x},330)`}>
          <rect x={-w / 2} y={-h} width={w} height={h} fill={i % 2 ? '#A89A84' : '#B9AB92'} stroke="#6E6252" strokeWidth={4} />
          <rect x={-w / 2 - 8} y={-h - 18} width={w + 16} height={22} fill="#8C7E68" />
          {Array.from({ length: 3 }).map((_, r) => Array.from({ length: 2 }).map((_, c) => (
            <rect key={`${r}${c}`} x={-w / 2 + 28 + c * (w / 2)} y={-h + 34 + r * 80} width={w / 2 - 56} height={52} rx={6} fill="#4A4438" />
          )))}
        </g>
      ))}
      {/* água subindo */}
      <rect x={-500} y={nivel} width={1000} height={600} fill={AGUA} opacity={0.88} />
      <Ondas t={t} y={nivel} />
      {/* bote */}
      <g transform={`translate(${lerp(-560, 120, clamp((t - a - 1.2) / 5))},${nivel - 6})`}>
        <path d="M-70,0 L70,0 L50,30 L-50,30 Z" fill="#6B4A2E" stroke={INK} strokeWidth={4} />
        <line x1={0} y1={0} x2={30} y2={-70} stroke={INK} strokeWidth={5} />
      </g>
      <g transform={`translate(0,-400) scale(${pop(t, a + 0.2, 0.3)})`}>
        <rect x={-190} y={-60} width={380} height={110} rx={26} fill="rgba(20,16,12,.9)" stroke={MUST} strokeWidth={6} />
        <text x={0} y={20} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={74} fill="#fff">1941</text>
      </g>
      <g transform={`translate(0,-260) scale(${pop(t, guaibaT, 0.3)})`}>
        <rect x={-260} y={-48} width={520} height={88} rx={22} fill={AGUA_E} stroke="#fff" strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={44} fill="#fff">GUAÍBA: 4,76 m</text>
      </g>
      <Fonte text="ilustração · recorde de 08/05/1941" />
    </StageFrame>
  );
};

/* ---------- MÉTRICA: o muro e o sistema (régua de km + peças) ---------- */
export const MetricMuro: React.FC<{ t: number; a: number; diquesT: number; comportasT: number; bombasT: number }> = ({ t, a, diquesT, comportasT, bombasT }) => {
  const k = easeOut(clamp((t - a - 0.3) / 1.8));
  const km = 2.6 * k;
  const pecas: [number, string, string][] = [[diquesT, '⛰️', 'DIQUES'], [comportasT, '🚪', 'COMPORTAS'], [bombasT, '⚙️', 'CASAS DE BOMBAS']];
  return (
    <StageFrame fill="#E4EEF4">
      <text x={0} y={-400} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={INK}>MURO DA MAUÁ</text>
      {/* muro crescendo na horizontal */}
      <g transform="translate(-420,-230)">
        <rect x={0} y={-60} width={840 * k} height={120} fill="#9A9A92" stroke={INK} strokeWidth={6} />
        {Array.from({ length: Math.floor(14 * k) }).map((_, i) => <line key={i} x1={60 * i + 60} y1={-60} x2={60 * i + 60} y2={60} stroke="rgba(30,30,30,.25)" strokeWidth={4} />)}
        <line x1={0} y1={110} x2={840} y2={110} stroke={INK} strokeWidth={6} />
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <line x1={(840 / 2.6) * i} y1={95} x2={(840 / 2.6) * i} y2={125} stroke={INK} strokeWidth={6} />
            <text x={(840 / 2.6) * i} y={165} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={30} fill={INK}>{i} km</text>
          </g>
        ))}
      </g>
      <g transform="translate(0,40)">
        <rect x={-210} y={-70} width={420} height={120} rx={28} fill="rgba(20,16,12,.9)" stroke={MUST} strokeWidth={6} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={80} fill="#fff">{km.toFixed(1).replace('.', ',')} km</text>
      </g>
      {pecas.map(([at, e, txt], i) => (
        <g key={i} transform={`translate(${-310 + i * 310},280) scale(${pop(t, at, 0.3)})`}>
          <rect x={-140} y={-110} width={280} height={220} rx={28} fill="#fff" stroke={INK} strokeWidth={5} />
          <text x={0} y={-6} textAnchor="middle" fontFamily={F} fontSize={90}>{e}</text>
          <text x={0} y={72} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={txt.length > 10 ? 26 : 32} fill={INK}>{txt}</text>
        </g>
      ))}
      <Fonte text="Muro da Mauá: 2.647 m, obra de 1971 a 1974 (Wikipédia; Dmae)" />
    </StageFrame>
  );
};

/* ---------- MÉTRICA (virada): régua do Guaíba · 1941, projeto 6 m e 2024 ---------- */
export const MetricRegua: React.FC<{ t: number; a: number; projetoT: number; modo: 'projeto' | '2024'; recordeT?: number }> = ({ t, a, projetoT, modo, recordeT = 0 }) => {
  const Y = (m: number) => 400 - m * 110; // 0 m em y=400, 7 m em y=-370
  const n1941 = modo === 'projeto' ? easeInOut(clamp((t - a - 0.2) / 1.2)) * 4.76 : 4.76;
  const n2024 = modo === '2024' ? easeInOut(clamp((t - a - 0.3) / 2.2)) * 5.33 : 0;
  const linha6 = modo === 'projeto' ? easeOut(clamp((t - projetoT) / 0.6)) : 1;
  const agua = modo === '2024' ? n2024 : n1941;
  return (
    <StageFrame fill="#E9EEF1">
      {/* régua */}
      <g transform="translate(-220,0)">
        <rect x={-70} y={Y(7)} width={140} height={Y(0) - Y(7)} fill="#fff" stroke={INK} strokeWidth={6} />
        <rect x={-64} y={Y(agua)} width={128} height={Y(0) - Y(agua)} fill={modo === '2024' ? AGUA_E : AGUA} />
        {Array.from({ length: 8 }).map((_, m) => (
          <g key={m}>
            <line x1={-70} y1={Y(m)} x2={-30} y2={Y(m)} stroke={INK} strokeWidth={5} />
            <text x={-90} y={Y(m) + 12} textAnchor="end" fontFamily={F} fontWeight={800} fontSize={32} fill={INK}>{m} m</text>
          </g>
        ))}
      </g>
      {/* 1941 */}
      <g opacity={modo === '2024' ? 0.75 : 1}>
        <line x1={-150} y1={Y(4.76)} x2={130} y2={Y(4.76)} stroke="#6E6252" strokeWidth={6} strokeDasharray="16 10" />
        <text x={150} y={Y(4.76) + 14} fontFamily={F} fontWeight={900} fontSize={40} fill="#6E6252">1941 · 4,76 m</text>
      </g>
      {/* linha do projeto */}
      <g opacity={linha6}>
        <line x1={-150} y1={Y(6)} x2={-150 + 280 * linha6} y2={Y(6)} stroke={GREEN} strokeWidth={10} />
        <g transform={`translate(150,${Y(6)}) scale(${0.6 + 0.4 * linha6})`}>
          <rect x={0} y={-44} width={320} height={80} rx={20} fill={GREEN} stroke="#fff" strokeWidth={5} />
          <text x={160} y={12} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#fff">PROJETO · 6 m</text>
        </g>
      </g>
      {/* 2024 */}
      {modo === '2024' && (
        <g>
          <line x1={-150} y1={Y(n2024)} x2={130} y2={Y(n2024)} stroke={RED} strokeWidth={8} />
          <g transform={`translate(150,${Y(5.33) + 70}) scale(${pop(t, recordeT, 0.3)})`}>
            <rect x={0} y={-48} width={330} height={92} rx={22} fill={RED} stroke="#fff" strokeWidth={5} />
            <text x={165} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#fff">2024 · {n2024.toFixed(2).replace('.', ',')} m</text>
          </g>
        </g>
      )}
      <Fonte text={modo === '2024' ? 'pico de 05/05/2024, maior já medido (MetSul) · projeto: UFRGS' : 'proteção definida para 6 m (UFRGS) · recorde de 1941'} />
    </StageFrame>
  );
};

/* ---------- Corrente: se um elo falha, a água passa ---------- */
export const StageCorrente: React.FC<{ t: number; a: number; rompeT: number; vazaT: number; bombasT: number; energiaT: number }> = ({ t, a, rompeT, vazaT, bombasT, energiaT }) => {
  const elos: [string, string, number][] = [['🧱', 'MURO', 0], ['🚪', 'COMPORTA', rompeT], ['⚙️', 'BOMBAS', bombasT], ['⚡', 'ENERGIA', energiaT]];
  const quebra = clamp((t - rompeT) / 0.4);
  return (
    <StageFrame fill="#DDE4EA">
      <text x={0} y={-400} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill={INK} opacity={clamp((t - a) / 0.3)}>SISTEMA = CORRENTE</text>
      {elos.map(([e, txt, falhaT], i) => {
        const falhou = falhaT > 0 && t >= falhaT;
        const dy = i === 1 ? quebra * 40 : 0;
        const rot = i === 1 ? quebra * 14 : 0;
        return (
          <g key={i} transform={`translate(${-345 + i * 230},${-120 + dy}) rotate(${rot}) scale(${pop(t, a + 0.2 + i * 0.15, 0.3)})`}>
            <rect x={-95} y={-130} width={190} height={260} rx={95} fill="none" stroke={falhou ? RED : '#5E6B75'} strokeWidth={34} />
            <circle cx={0} cy={0} r={62} fill="#fff" stroke={falhou ? RED : INK} strokeWidth={5} />
            <text x={0} y={24} textAnchor="middle" fontFamily={F} fontSize={66}>{e}</text>
            <text x={0} y={185} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={falhou ? RED : INK}>{txt}</text>
            {falhou && <text x={70} y={-120} textAnchor="middle" fontFamily={F} fontSize={60}>❌</text>}
          </g>
        );
      })}
      {/* água passando pela falha */}
      {t > rompeT && (
        <g opacity={clamp((t - rompeT) / 0.5)}>
          <rect x={-500} y={260 - clamp((t - rompeT) / 4) * 60} width={1000} height={300} fill={AGUA} opacity={0.85} />
          <Ondas t={t} y={260 - clamp((t - rompeT) / 4) * 60} />
        </g>
      )}
      <g transform={`translate(0,360) scale(${pop(t, vazaT, 0.3)})`}>
        <rect x={-330} y={-46} width={660} height={86} rx={22} fill="rgba(20,16,12,.9)" stroke={RED} strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={36} fill="#fff">OUTRAS COMPORTAS VAZARAM</text>
      </g>
      <Fonte text="comporta 14 rompeu; casas de bombas alagadas (UFRGS, Matinal)" />
    </StageFrame>
  );
};

/* ---------- As duas versões (sem apontar culpado) ---------- */
export const StageVersoes: React.FC<{ t: number; a: number; manutT: number; projT: number; chuvaT: number }> = ({ t, a, manutT, projT, chuvaT }) => {
  const Card: React.FC<{ x: number; at: number; e: string; txt: string }> = ({ x, at, e, txt }) => (
    <g transform={`translate(${x},-60) scale(${pop(t, at, 0.3)})`}>
      <rect x={-210} y={-230} width={420} height={420} rx={36} fill="#fff" stroke={MUST} strokeWidth={8} />
      <text x={0} y={-40} textAnchor="middle" fontFamily={F} fontSize={150}>{e}</text>
      <text x={0} y={110} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={42} fill={INK}>{txt}</text>
    </g>
  );
  return (
    <StageFrame fill="#E7E2D8">
      <text x={0} y={-400} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill={INK} opacity={clamp((t - a) / 0.3)}>POR QUE FALHOU?</text>
      <Card x={-235} at={manutT} e="🔧" txt="MANUTENÇÃO?" />
      <Card x={235} at={projT} e="📐" txt="PROJETO?" />
      <g transform={`translate(0,300) scale(${pop(t, chuvaT, 0.3)})`}>
        <rect x={-330} y={-50} width={660} height={92} rx={24} fill={AGUA_E} stroke="#fff" strokeWidth={5} />
        <text x={0} y={14} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={38} fill="#fff">🌧️ + CHUVA FORA DO PADRÃO</text>
      </g>
      <Fonte text="as fontes divergem: especialistas, prefeitura e MP-RS" />
    </StageFrame>
  );
};

/* ---------- MÉTRICA: 8 de 14 comportas viraram concreto ---------- */
export const MetricComportas: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const trocadas = Math.floor(clamp((t - a - 0.6) / 2.0) * 8 + 0.0001);
  return (
    <StageFrame fill="#E6EBEE">
      <text x={0} y={-400} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={50} fill={INK}>COMPORTAS DEPOIS DA CHEIA</text>
      {Array.from({ length: 14 }).map((_, i) => {
        const col = i % 7, row = Math.floor(i / 7);
        const virou = i < trocadas;
        const s = virou ? pop(t, a + 0.6 + (i + 1) * 0.25, 0.25) : 1;
        return (
          <g key={i} transform={`translate(${-390 + col * 130},${-210 + row * 190}) scale(${s})`}>
            {virou ? (
              <rect x={-50} y={-70} width={100} height={140} rx={8} fill="#8E8E88" stroke={INK} strokeWidth={5} />
            ) : (
              <g>
                <rect x={-50} y={-70} width={100} height={140} rx={8} fill="#5E7A8E" stroke={INK} strokeWidth={5} />
                <line x1={-50} y1={-20} x2={50} y2={-20} stroke={INK} strokeWidth={4} />
                <line x1={-50} y1={30} x2={50} y2={30} stroke={INK} strokeWidth={4} />
              </g>
            )}
          </g>
        );
      })}
      <g transform="translate(0,250)">
        <rect x={-300} y={-90} width={600} height={170} rx={34} fill="rgba(20,16,12,.9)" stroke={MUST} strokeWidth={6} />
        <text x={0} y={10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={96} fill="#fff">{trocadas} DE 14</text>
        <text x={0} y={60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={MUST}>VIRARAM PAREDES DE CONCRETO</text>
      </g>
      <Fonte text="Dmae, maio de 2025 · ilustração" />
    </StageFrame>
  );
};

/* ---------- Clima: escurece e chove no trecho de 2024 ---------- */
export const ChuvaSobria: React.FC<{ t: number; forca: number; w?: number; h?: number }> = ({ t, forca, w = 1080, h = 1920 }) => {
  if (forca <= 0.01) return null;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ position: 'absolute', pointerEvents: 'none' }}>
      <rect width={w} height={h} fill={`rgba(16,22,34,${0.38 * forca})`} />
      {Array.from({ length: 90 }).map((_, i) => {
        const x = ((i * 131.7) % (w + 200)) - 100 + Math.sin(i) * 20;
        const y = ((i * 211.3 + t * 1500) % (h + 200)) - 100;
        return <line key={i} x1={x} y1={y} x2={x - 12} y2={y + 46} stroke="#C9D6E6" strokeWidth={3} strokeLinecap="round" opacity={0.45 * forca} />;
      })}
    </svg>
  );
};
