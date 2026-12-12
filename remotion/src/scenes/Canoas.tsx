import React from 'react';
import { MUST, clamp, easeOut, easeInOut, lerp, pop } from '../lib';
import { StageFrame } from './Gremio';

/* #017 · Sexta das cidades: Canoas.
   Cenário novo: a estação de trem antiga no fim da tarde, com chácaras de árvores grandes em volta,
   o trem chegando e um avião antigo cruzando o céu (Base Aérea). Quadros 1000x1000 centrados em 0,0. */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const TINTA = '#2B2118';
const VERDE = '#2E7D32';

const Arvore: React.FC<{ x: number; y: number; s?: number; c?: string; t: number }> = ({ x, y, s = 1, c = '#3E6B3A', t }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-16} y={-200} width={32} height={200} fill="#5A4030" />
    <g transform={`rotate(${Math.sin(t * 0.9 + x) * 1.5} 0 -200)`}>
      <circle cx={0} cy={-280} r={120} fill={c} />
      <circle cx={-90} cy={-230} r={80} fill={c} />
      <circle cx={90} cy={-235} r={85} fill={c} />
      <circle cx={-30} cy={-330} r={70} fill="#4C7E44" opacity={0.7} />
    </g>
  </g>
);

const Trem: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {/* locomotiva a vapor */}
    <g>
      <rect x={0} y={-150} width={230} height={110} rx={14} fill="#2A2A2E" />
      <rect x={150} y={-230} width={90} height={100} fill="#3A1F1A" />
      <rect x={165} y={-215} width={60} height={45} fill="#F7D27A" opacity={0.85} />
      <rect x={40} y={-210} width={34} height={64} fill="#1A1A1A" />
      <path d="M-30,-40 L0,-110 L0,-40 Z" fill="#5A5A60" />
      {[50, 130, 200].map((cx, i) => <g key={i}><circle cx={cx} cy={-30} r={30} fill="#1A1A1A" /><circle cx={cx} cy={-30} r={10} fill="#8E2A22" /></g>)}
      {[0, 1, 2, 3].map((i) => {
        const l = (t * 0.6 + i * 0.25) % 1;
        return <circle key={i} cx={57 - l * 60} cy={-230 - l * 220} r={26 + l * 60} fill="#E9E4DC" opacity={0.55 * (1 - l)} />;
      })}
    </g>
    {/* vagões */}
    {[260, 520].map((vx, i) => (
      <g key={i} transform={`translate(${vx},0)`}>
        <rect x={0} y={-170} width={240} height={130} rx={12} fill={i ? '#2E5A3E' : '#7A2A22'} />
        <rect x={-6} y={-182} width={252} height={18} rx={6} fill="#3A3A3E" />
        {[20, 80, 140, 200].map((wx, j) => <rect key={j} x={wx - 2} y={-150} width={36} height={40} rx={4} fill="#F7D27A" opacity={0.8} />)}
        {[40, 200].map((cx, j) => <circle key={j} cx={cx} cy={-30} r={24} fill="#1A1A1A" />)}
      </g>
    ))}
  </g>
);

const Aviao: React.FC<{ p: number }> = ({ p }) => (
  <g transform={`translate(${lerp(-300, 1500, p)},${lerp(420, 300, p)}) rotate(-4)`} opacity={p > 0 && p < 1 ? 1 : 0}>
    <rect x={-90} y={-14} width={180} height={28} rx={14} fill="#5E6B4E" />
    <rect x={-40} y={-50} width={110} height={12} rx={4} fill="#4E5A40" />
    <rect x={-40} y={20} width={110} height={12} rx={4} fill="#4E5A40" />
    <path d="M-90,0 L-130,-36 L-110,0 Z" fill="#4E5A40" />
    <circle cx={96} cy={0} r={8} fill="#2A2A2A" />
    <ellipse cx={104} cy={0} rx={6} ry={34 * Math.abs(Math.sin(p * 400))} fill="#999" opacity={0.6} />
  </g>
);

/* ---------- cenário ---------- */
export const EstacaoWorld: React.FC<{ t: number; trem: number; aviao?: number; sobrio?: number; w?: number; h?: number }> = ({ t, trem, aviao = 0, sobrio = 0, w = 1080, h = 1920 }) => {
  const hz = h * 0.62;
  return (
    <g>
      <defs>
        <linearGradient id="esCeu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3F4E8A" />
          <stop offset="0.45" stopColor="#D9708A" />
          <stop offset="0.8" stopColor="#F7B267" />
          <stop offset="1" stopColor="#FCD9A0" />
        </linearGradient>
        <radialGradient id="esSol" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#FFF1C4" />
          <stop offset="0.3" stopColor="#FFC870" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFC870" stopOpacity={0} />
        </radialGradient>
      </defs>
      <rect x={-700} y={-700} width={w + 1400} height={hz + 760} fill="url(#esCeu)" />
      <circle cx={w * 0.2} cy={hz - 90} r={300} fill="url(#esSol)" />
      <circle cx={w * 0.2} cy={hz - 90} r={70} fill="#FFE7A8" />
      {[[w * 0.7, h * 0.12], [w * 0.1, h * 0.2], [w * 1.1, h * 0.26]].map(([cx, cy], i) => (
        <ellipse key={i} cx={cx + Math.sin(t * 0.1 + i) * 30} cy={cy} rx={170} ry={26} fill="#F6A6A0" opacity={0.6} />
      ))}
      <Aviao p={aviao} />
      {/* chácaras e árvores grandes ao fundo */}
      <path d={`M-700,${hz - 20} Q${w * 0.3},${hz - 80} ${w * 0.6},${hz - 40} T${w + 700},${hz - 50} L${w + 700},${hz + 40} L-700,${hz + 40} Z`} fill="#5F7F4A" />
      {[[-80, 0.8], [90, 0.95], [880, 1.0], [1060, 0.85], [1180, 0.9]].map(([x, s], i) => <Arvore key={i} x={x} y={hz + 10} s={s} t={t} c={i % 2 ? '#3E6B3A' : '#4F7A3E'} />)}
      <g transform={`translate(${w * 0.86},${hz - 6})`}>
        <rect x={-70} y={-90} width={140} height={90} fill="#E9D7B8" />
        <path d="M-90,-86 L0,-150 L90,-86 Z" fill="#A0452E" />
        <rect x={-18} y={-50} width={36} height={50} fill="#6B4226" />
      </g>
      {/* prédio da estação */}
      <g transform={`translate(${w * 0.42},${hz + 30})`}>
        <rect x={-270} y={-230} width={540} height={230} fill="#EFE2C4" />
        <rect x={-270} y={-40} width={540} height={40} fill="#C9B48E" />
        <path d="M-310,-226 L-240,-300 L240,-300 L310,-226 Z" fill="#8E3B2A" />
        <rect x={-120} y={-290} width={240} height={60} rx={8} fill="#F7EEDB" stroke="#5A3A22" strokeWidth={5} />
        <text x={0} y={-248} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={40} fill="#5A3A22">CANOAS</text>
        {[-200, -110, 110, 200].map((x, i) => <g key={i}><rect x={x - 28} y={-180} width={56} height={110} rx={28} fill="#6E8BA8" stroke="#5A3A22" strokeWidth={6} /><rect x={x - 2} y={-180} width={4} height={110} fill="#5A3A22" /></g>)}
        <rect x={-40} y={-170} width={80} height={170} rx={40} fill="#6B4226" />
        <g transform="translate(0,-320)">
          <circle cx={0} cy={0} r={30} fill="#F7EEDB" stroke="#5A3A22" strokeWidth={5} />
          <path d="M0,0 L0,-18 M0,0 L12,6" stroke="#5A3A22" strokeWidth={4} />
        </g>
        {/* toldo da plataforma */}
        <rect x={-340} y={-60} width={680} height={14} fill="#5A3A22" />
        {[-320, -160, 160, 320].map((x, i) => <rect key={i} x={x - 5} y={-46} width={10} height={60} fill="#5A3A22" />)}
      </g>
      {/* plataforma e trilho */}
      <rect x={-700} y={hz + 30} width={w + 1400} height={70} fill="#A89C8C" />
      <rect x={-700} y={hz + 96} width={w + 1400} height={10} fill="#7E7366" />
      <rect x={-700} y={hz + 106} width={w + 1400} height={90} fill="#6B5A48" />
      {Array.from({ length: 40 }).map((_, i) => <rect key={i} x={-700 + i * 70} y={hz + 140} width={40} height={14} fill="#4A3A2A" />)}
      <rect x={-700} y={hz + 132} width={w + 1400} height={6} fill="#B8B8BE" />
      <rect x={-700} y={hz + 160} width={w + 1400} height={6} fill="#B8B8BE" />
      <g transform={`translate(${lerp(1300, -120, easeOut(clamp(trem)))},${hz + 150}) scale(0.62)`}>
        <Trem t={t} />
      </g>
      {/* chão da frente: gramado com caminho de terra */}
      <rect x={-700} y={hz + 196} width={w + 1400} height={h - hz + 700} fill="#6E9450" />
      <path d={`M${w * 0.25},${h + 700} Q${w * 0.4},${hz + 420} ${w * 0.45},${hz + 200} L${w * 0.58},${hz + 200} Q${w * 0.6},${hz + 420} ${w * 0.8},${h + 700} Z`} fill="#BFA17A" opacity={0.6} />
      {Array.from({ length: 34 }).map((_, i) => {
        const gx = ((i * 233.3) % (w + 200)) - 100, gy = hz + 260 + ((i * 91.7) % (h - hz - 260));
        return <path key={i} d={`M${gx},${gy} l-8,-22 M${gx},${gy} l2,-26 M${gx},${gy} l10,-20`} stroke="#4E7432" strokeWidth={4} strokeLinecap="round" />;
      })}
      <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#FF9A4A" opacity={0.07 * (1 - sobrio)} />
      <rect x={-700} y={-700} width={w + 1400} height={h + 1400} fill="#2A3A55" opacity={0.42 * sobrio} />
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

/* linha do tempo 1874 → 1937 → 1939 (métrica): cada marco acende no seu instante */
export const MetricLinhaCanoas: React.FC<{ t: number; a: number; marcos: [string, string, number][] }> = ({ t, a, marcos }) => {
  const k = easeOut(clamp((t - a) / 0.6));
  return (
    <StageFrame fill="#FFF4DC">
      <Faixa t={t} at={a} texto="🚂 LINHA DO TEMPO DE CANOAS" />
      <rect x={-400} y={-12} width={800 * k} height={24} rx={12} fill="#C9B48E" />
      {marcos.map(([ano, txt, at], i) => {
        const x = -330 + i * 330;
        const on = clamp((t - at) / 0.3);
        return (
          <g key={i} transform={`translate(${x},0)`}>
            <circle cx={0} cy={0} r={34 + 10 * on} fill={on > 0 ? MUST : '#D8CCB4'} stroke={TINTA} strokeWidth={5} />
            <text x={0} y={-80} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill={on > 0 ? TINTA : '#B8AA90'} transform={`scale(${1 + 0.25 * Math.max(0, 1 - (t - at) / 0.4) * on})`}>{ano}</text>
            {txt.split('\n').map((l, j) => <text key={j} x={0} y={110 + j * 42} textAnchor="middle" fontFamily={F} fontWeight={800} fontSize={32} fill={TINTA} opacity={on}>{l}</text>)}
          </g>
        );
      })}
      <text x={0} y={430} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={24} fill="#7A6A55">Fontes: Prefeitura de Canoas · Unilasalle · Decreto Estadual nº 7.839</text>
    </StageFrame>
  );
};

/* a placa da estação: CAPÃO DAS CANOAS, e o "capão" (matinho no meio do campo) */
export const StagePlacaCapao: React.FC<{ t: number; a: number; capaoT: number }> = ({ t, a, capaoT }) => {
  const k = easeOut(clamp((t - a) / 0.5));
  const m = easeOut(clamp((t - capaoT) / 0.6));
  return (
    <StageFrame fill="#F7E1B8">
      <rect x={-500} y={150} width={1000} height={350} fill="#9CBB6E" />
      {/* capão: tufo de mato no meio do campo */}
      <g transform={`translate(0,170) scale(${m})`}>
        {[[-140, 0, 80], [-60, -30, 100], [40, -20, 95], [130, 5, 75], [-10, 10, 70]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y - r} r={r} fill={i % 2 ? '#3E6B3A' : '#4F7A3E'} />)}
      </g>
      <g transform={`translate(0,${lerp(-600, -170, k)}) rotate(${Math.sin(t * 2) * 1.5})`}>
        <rect x={-6} y={-120} width={12} height={80} fill="#5A3A22" />
        <rect x={-380} y={-40} width={760} height={170} rx={16} fill="#1E3A5A" stroke="#F7EEDB" strokeWidth={10} />
        <text x={0} y={30} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#F7EEDB">CAPÃO DAS</text>
        <text x={0} y={100} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={60} fill="#F7EEDB">CANOAS</text>
      </g>
      {m > 0.5 && <g transform={`translate(260,30) scale(${pop(t, capaoT + 0.3)})`}>
        <rect x={-170} y={-40} width={340} height={70} rx={20} fill="#fff" stroke={TINTA} strokeWidth={4} />
        <text x={0} y={8} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={28} fill={TINTA}>👇 ISSO É UM CAPÃO</text>
      </g>}
    </StageFrame>
  );
};

/* virada: a árvore enorme cai, vira uma canoa (versão 1) e depois várias (versão 2) */
export const StageArvoreCanoa: React.FC<{ t: number; a: number; canoaT: number; variasT: number }> = ({ t, a, canoaT, variasT }) => {
  const cai = easeInOut(clamp((t - (canoaT - 0.9)) / 0.6));
  const vira = clamp((t - canoaT) / 0.4);
  const varias = easeOut(clamp((t - variasT) / 0.6));
  const Canoa: React.FC<{ s?: number }> = ({ s = 1 }) => (
    <g transform={`scale(${s})`}>
      <path d="M-220,-20 Q0,90 220,-20 L190,-40 Q0,30 -190,-40 Z" fill="#8B5A34" stroke={TINTA} strokeWidth={6} />
      <path d="M-190,-40 Q0,30 190,-40" stroke="#C48A55" strokeWidth={8} fill="none" />
    </g>
  );
  return (
    <StageFrame fill="#E9F2FA">
      <rect x={-500} y={200} width={1000} height={300} fill="#9CBB6E" />
      <path d="M-500,330 Q0,280 500,330 L500,500 L-500,500 Z" fill="#6FA0C8" />
      <Faixa t={t} at={a + 0.2} texto="⚖️ UMA DAS VERSÕES" cor="#3A4A5C" />
      {vira < 1 && (
        <g transform={`translate(-60,220) rotate(${cai * 88})`} opacity={1 - vira}>
          <rect x={-30} y={-420} width={60} height={420} fill="#6B4226" />
          <circle cx={0} cy={-470} r={150} fill="#3E6B3A" />
          <circle cx={-110} cy={-400} r={90} fill="#4F7A3E" />
          <circle cx={110} cy={-405} r={95} fill="#4F7A3E" />
        </g>
      )}
      {vira > 0 && varias < 1 && <g transform={`translate(0,${300 + Math.sin(t * 3) * 6}) scale(${0.6 + 0.4 * easeOut(vira)})`} opacity={1 - varias}><Canoa s={1.3} /></g>}
      {varias > 0 && [[-260, 290, 0.7], [0, 330, 0.8], [260, 295, 0.7], [-130, 380, 0.65], [140, 390, 0.65]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x},${y + Math.sin(t * 3 + i) * 5}) scale(${s * clamp(varias * 5 - i)})`}><Canoa /></g>
      ))}
      {vira > 0 && <g transform={`translate(0,-150) scale(${pop(t, canoaT)})`}>
        <text x={0} y={0} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={54} fill={TINTA}>{varias > 0.2 ? 'OU VÁRIAS CANOAS DO MATO' : '1 ÁRVORE = 1 CANOA'}</text>
      </g>}
    </StageFrame>
  );
};

/* veraneio: chácara com rede e sombra; família descendo do trem com mala */
export const StageVeraneio: React.FC<{ t: number; a: number; chacT: number }> = ({ t, a, chacT }) => {
  const k = easeOut(clamp((t - chacT) / 0.6));
  const balanco = Math.sin(t * 2) * 8;
  return (
    <StageFrame fill="#FCE3B0">
      <circle cx={330} cy={-300} r={90} fill="#FFD36A" />
      <rect x={-500} y={140} width={1000} height={360} fill="#8DBB5A" />
      <Faixa t={t} at={a + 0.2} texto="☀️ VERANEIO EM CANOAS" />
      <g transform={`scale(${k})`} opacity={k}>
        {/* chácara */}
        <g transform="translate(-230,150)">
          <rect x={-130} y={-170} width={260} height={170} fill="#F4E6CC" stroke={TINTA} strokeWidth={5} />
          <path d="M-160,-165 L0,-270 L160,-165 Z" fill="#A0452E" stroke={TINTA} strokeWidth={5} />
          <rect x={-30} y={-100} width={60} height={100} fill="#6B4226" />
          <rect x={-105} y={-130} width={50} height={45} fill="#9CC0DA" stroke={TINTA} strokeWidth={4} />
          <rect x={55} y={-130} width={50} height={45} fill="#9CC0DA" stroke={TINTA} strokeWidth={4} />
        </g>
        {/* duas árvores e a rede */}
        {[90, 380].map((x, i) => (
          <g key={i} transform={`translate(${x},160)`}>
            <rect x={-14} y={-230} width={28} height={230} fill="#5A4030" />
            <circle cx={0} cy={-280} r={100} fill="#3E6B3A" />
          </g>
        ))}
        <g transform={`rotate(${balanco} 235 -50)`}>
          <path d="M100,-50 Q235,60 370,-50" stroke="#C62828" strokeWidth={26} fill="none" />
          <path d="M100,-50 Q235,60 370,-50" stroke={MUST} strokeWidth={8} fill="none" strokeDasharray="20 16" />
          <text x={235} y={10} textAnchor="middle" fontFamily={F} fontSize={50}>😎</text>
        </g>
        <g transform="translate(-20,330)">
          <text x={0} y={0} textAnchor="middle" fontFamily={F} fontSize={64}>🧳👒</text>
        </g>
      </g>
    </StageFrame>
  );
};

/* população: contador até 347.657 (Censo 2022) e o selo de 3ª maior do RS */
export const MetricPopCanoas: React.FC<{ t: number; a: number; fimT: number; terceiraT: number }> = ({ t, a, fimT, terceiraT }) => {
  const k = easeOut(clamp((t - a) / Math.max(0.5, fimT - a)));
  const n = Math.round(347657 * k);
  return (
    <StageFrame fill="#FFF4DC">
      <Faixa t={t} at={a} texto="👥 MORADORES DE CANOAS" />
      <text x={0} y={-60} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={140} fill={TINTA}>{n.toLocaleString('pt-BR')}</text>
      <rect x={-400} y={10} width={800} height={36} rx={18} fill="#E3D6BC" />
      <rect x={-400} y={10} width={800 * k} height={36} rx={18} fill={VERDE} />
      {t >= terceiraT && (
        <g transform={`translate(0,200) rotate(-4) scale(${pop(t, terceiraT, 0.3)})`}>
          <circle cx={0} cy={0} r={120} fill={MUST} stroke={TINTA} strokeWidth={8} />
          <text x={0} y={-10} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={80} fill={TINTA}>3ª</text>
          <text x={0} y={46} textAnchor="middle" fontFamily={F} fontWeight={900} fontSize={30} fill={TINTA}>MAIOR DO RS</text>
        </g>
      )}
      <text x={0} y={430} textAnchor="middle" fontFamily={F} fontWeight={600} fontSize={26} fill="#7A6A55">Fonte: IBGE, Censo 2022</text>
    </StageFrame>
  );
};
