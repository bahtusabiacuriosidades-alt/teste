import React from 'react';

/* Personagens no estilo "desenho chapado" (cores lisas, contorno grosso, cabeça grande), com esqueleto de verdade:
   quadril → coxa → joelho → canela → pé, ombro → braço → cotovelo → antebraço → mão; ciclo de caminhada/corrida
   com o pé de apoio no chão (o quadril sobe e desce com a perna), braços em oposição, piscada.
   Todos olham pra direita (+x); use flip pra virar. Pés no y = 0. (28/12/2026, teste do clipe "Céu, Sol, Sul") */

export const OL = '#2B1D14';
const OW = 7;
const rad = (d: number) => (d * Math.PI) / 180;

/* segmento de membro: contorno e recheio em duas passadas (pra a junta não mostrar emenda) */
type Seg = { x1: number; y1: number; x2: number; y2: number; w: number; c: string };
const SegsOL: React.FC<{ s: Seg[] }> = ({ s }) => <>{s.map((g, i) => <line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke={OL} strokeWidth={g.w + OW * 2} strokeLinecap="round" />)}</>;
const SegsFill: React.FC<{ s: Seg[] }> = ({ s }) => <>{s.map((g, i) => <line key={i} x1={g.x1} y1={g.y1} x2={g.x2} y2={g.y2} stroke={g.c} strokeWidth={g.w} strokeLinecap="round" />)}</>;
const Membro: React.FC<{ s: Seg[] }> = ({ s }) => <g><SegsOL s={s} /><SegsFill s={s} /></g>;

/* perna: ângulos em graus a partir da vertical (positivo = pra frente) */
const perna = (hx: number, hy: number, th: number, knee: number, a: number, b: number) => {
  const kx = hx + a * Math.sin(rad(th)), ky = hy + a * Math.cos(rad(th));
  const t2 = th - knee;
  const fx = kx + b * Math.sin(rad(t2)), fy = ky + b * Math.cos(rad(t2));
  return { kx, ky, fx, fy, t2 };
};
const braco = (sx: number, sy: number, th: number, cot: number, a: number, b: number) => {
  const ex = sx + a * Math.sin(rad(th)), ey = sy + a * Math.cos(rad(th));
  const t2 = th + cot;
  const hx = ex + b * Math.sin(rad(t2)), hy = ey + b * Math.cos(rad(t2));
  return { ex, ey, hx, hy, t2 };
};

const Mao: React.FC<{ x: number; y: number; c: string; r?: number; ang?: number }> = ({ x, y, c, r = 20, ang = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${ang})`}>
    <circle r={r} fill={c} stroke={OL} strokeWidth={OW - 1} />
    {/* 5 dedos: 4 marcas + polegar */}
    <path d={`M${-r * 0.55},${r * 0.35} v${r * 0.5} M${-r * 0.18},${r * 0.45} v${r * 0.55} M${r * 0.18},${r * 0.45} v${r * 0.55} M${r * 0.55},${r * 0.35} v${r * 0.5}`} stroke={OL} strokeWidth={4} strokeLinecap="round" />
    <ellipse cx={r * 0.85} cy={-r * 0.1} rx={r * 0.32} ry={r * 0.5} fill={c} stroke={OL} strokeWidth={4} transform={`rotate(-30 ${r * 0.85} ${-r * 0.1})`} />
  </g>
);

export type Look = {
  pele: string; camisa: string; listras?: string; colete?: string; lenco?: string; calca: string; calcaCurta?: boolean; bombacha?: boolean;
  bota?: string; descalco?: boolean; chapeu?: string; bone?: string; bigode?: boolean; cabelo: string; vestido?: string; trancas?: boolean; flor?: string;
};
export const LAURO_C: Look = { pele: '#E7B286', camisa: '#FBF7EF', colete: '#7A4A2A', lenco: '#D9A021', calca: '#8E9098', bombacha: true, bota: '#232020', chapeu: '#262224', bigode: true, cabelo: '#3B2416' };
export const PIA_C: Look = { pele: '#EDBB90', camisa: '#FFFFFF', listras: '#2F6FD6', calca: '#2350B0', calcaCurta: true, descalco: true, bone: '#2F6FD6', cabelo: '#6A3E1E' };
export const GURIA_C: Look = { pele: '#F0C29C', camisa: '#F7B8C9', calca: '#F7B8C9', descalco: true, cabelo: '#6B3A1A', vestido: '#F7B8C9', trancas: true, flor: '#FF5A8A' };

export type Cara = 'sorri' | 'ri' | 'ai' | 'canta' | 'espanto';

export const Boneco: React.FC<{
  t: number; look: Look; s?: number;
  /** fase do passo (radianos); use andar>0 pra ligar o ciclo */
  fase?: number; andar?: number; correr?: number;
  /** pose especial: pisou no espinho (perna da frente pra cima, pulando num pé só) */
  ai?: number;
  aceno?: number; /* braço de trás acenando */
  cara?: Cara; flip?: boolean; pele?: string; olharY?: number;
}> = ({ t, look, s = 1, fase = 0, andar = 0, correr = 0, ai = 0, aceno = 0, cara = 'sorri', flip, pele, olharY = 0 }) => {
  const P = pele || look.pele;
  const kid = !look.bombacha;
  const A = kid ? 78 : 118, B = kid ? 72 : 112;     // coxa, canela
  const TOR = kid ? 150 : 205, HR = kid ? 82 : 86;  // tronco, raio da cabeça
  const amp = (andar ? 22 : 0) + correr * 16;
  const th1 = amp * Math.sin(fase), th2 = amp * Math.sin(fase + Math.PI);
  const k1 = (andar ? 38 : 0) * Math.max(0, Math.cos(fase)) ** 1.4 + correr * 50 * Math.max(0, Math.cos(fase));
  const k2 = (andar ? 38 : 0) * Math.max(0, Math.cos(fase + Math.PI)) ** 1.4 + correr * 50 * Math.max(0, Math.cos(fase + Math.PI));
  // o pé de apoio toca o chão: o quadril fica na altura da perna mais "comprida" no momento
  const alt = (th: number, k: number) => A * Math.cos(rad(th)) + B * Math.cos(rad(th - k));
  let hipY = -Math.max(alt(th1, k1), alt(th2, k2));
  let lean = correr * 8;
  // pisou na roseta: perna da frente dobrada pra cima, pula na outra
  let pTh1 = th1, pK1 = k1, pTh2 = th2, pK2 = k2;
  if (ai > 0) {
    pTh1 = 70 * ai + th1 * (1 - ai); pK1 = 120 * ai + k1 * (1 - ai);
    pTh2 = th2 * (1 - ai); pK2 = k2 * (1 - ai);
    hipY = -(A + B) - Math.abs(Math.sin(t * 11)) * 46 * ai;
    lean = -6 * ai;
  }
  const breathe = Math.sin(t * 2.4) * 3;
  const sh = hipY - TOR; // ombro
  const L1 = perna(14, hipY, pTh1, pK1, A, B); // perna da frente (lado direito do personagem, perto de nós)
  const L2 = perna(-14, hipY, pTh2, pK2, A, B);
  const coxaW = look.bombacha ? 74 : kid ? 46 : 46, canW = look.bombacha ? 44 : 34;
  const segP = (L: ReturnType<typeof perna>, hx: number) => {
    const out: Seg[] = [];
    if (look.calcaCurta) {
      const mx = hx + (L.kx - hx) * 0.55, my = hipY + (L.ky - hipY) * 0.55;
      out.push({ x1: mx, y1: my, x2: L.kx, y2: L.ky, w: 32, c: P });
      out.push({ x1: hx, y1: hipY, x2: mx, y2: my, w: coxaW, c: look.calca });
    } else out.push({ x1: hx, y1: hipY, x2: L.kx, y2: L.ky, w: coxaW, c: look.vestido ? P : look.calca });
    out.push({ x1: L.kx, y1: L.ky, x2: L.fx, y2: L.fy, w: look.bota ? canW : 30, c: look.bota || P });
    return out;
  };
  const Pe: React.FC<{ L: ReturnType<typeof perna> }> = ({ L }) => {
    const c = look.bota || P;
    const ang = Math.max(-25, Math.min(35, -(L.t2) * 0.5));
    return <g transform={`translate(${L.fx},${L.fy}) rotate(${ang})`}><path d={look.bota ? 'M-26,-18 C-26,-30 6,-30 14,-20 L44,-6 C54,-2 52,12 40,12 L-24,12 C-32,12 -32,-4 -26,-18 Z' : 'M-18,-12 C-18,-22 8,-20 16,-12 L34,-2 C42,3 38,13 30,13 L-14,13 C-22,13 -24,0 -18,-12 Z'} fill={c} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />
      {look.descalco && <path d="M26,0 v8 M33,2 v7" stroke={OL} strokeWidth={3} />}</g>;
  };
  // braços
  const sw = (andar ? 26 : 6) + correr * 22;
  const bTh1 = -sw * Math.sin(fase), bTh2 = -sw * Math.sin(fase + Math.PI);
  const UA = kid ? 64 : 92, FA = kid ? 58 : 84, bw = kid ? 30 : 38;
  let farTh = bTh2 * 0.8 - 6, farCot = 18;
  if (aceno > 0) { farTh = farTh * (1 - aceno) + 160 * aceno; farCot = 30 * (1 - aceno) + (20 + Math.sin(t * 12) * 30) * aceno; }
  if (ai > 0) { farTh = farTh * (1 - ai) + 150 * ai; farCot = 30 + Math.sin(t * 14) * 25 * ai; }
  const far = braco(-22, sh + 22 + breathe, farTh, farCot, UA, FA);
  let nearTh = bTh1 * 0.8 + 6, nearCot = 28;
  const cuia = look.bombacha; // o Lauro segura a cuia na mão direita (o braço de perto)
  if (cuia) { nearTh = 8 + bTh1 * 0.3; nearCot = -95; }
  if (ai > 0) { nearTh = nearTh * (1 - ai) + 120 * ai; nearCot = 40 * ai; }
  const near = braco(26, sh + 22 + breathe, nearTh, nearCot, UA, FA);
  const manga = (b: ReturnType<typeof braco>, sx: number, sy: number): Seg[] => [
    { x1: sx, y1: sy, x2: b.ex, y2: b.ey, w: bw, c: look.vestido || look.camisa },
    { x1: b.ex, y1: b.ey, x2: b.hx, y2: b.hy, w: bw - 8, c: look.bombacha ? look.camisa : P },
  ];
  const blink = t % 3.3 > 3.18;
  const hy = sh - HR * 0.78 + breathe;
  const Cabeca = () => (
    <g transform={`translate(18,${hy}) rotate(${Math.sin(t * 1.6) * 2})`}>
      {look.trancas && <path d={`M-58,10 C-80,60 -70,110 -54,140`} stroke={look.cabelo} strokeWidth={22} strokeLinecap="round" fill="none" />}
      {look.trancas && <circle cx={-54} cy={146} r={12} fill={look.flor} stroke={OL} strokeWidth={4} />}
      <circle r={HR} fill={P} stroke={OL} strokeWidth={OW} />
      {/* cabelo atrás */}
      <path d={`M${-HR + 4},-10 C${-HR},${-HR * 0.9} ${HR * 0.4},${-HR * 1.12} ${HR * 0.85},-${HR * 0.45} C${HR * 0.3},-${HR * 0.62} -${HR * 0.2},-${HR * 0.5} -${HR * 0.42},-8 Z`} fill={look.cabelo} stroke={OL} strokeWidth={OW - 2} strokeLinejoin="round" />
      <ellipse cx={-HR * 0.42} cy={8} rx={12} ry={18} fill={P} stroke={OL} strokeWidth={5} />
      <circle cx={HR * 0.34} cy={HR * 0.3} r={12} fill="#FF9C8A" opacity={0.55} />
      {/* olhos */}
      {cara === 'ai' || cara === 'ri' || blink ? (
        <>
          <path d={`M${HR * 0.12},${-8 + olharY} q10,${cara === 'ai' ? -8 : 7} 20,0 M${HR * 0.56},${-8 + olharY} q10,${cara === 'ai' ? -8 : 7} 20,0`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      ) : (
        <>
          <ellipse cx={HR * 0.24} cy={-8 + olharY} rx={cara === 'espanto' ? 10 : 8} ry={cara === 'espanto' ? 14 : 12} fill={OL} />
          <ellipse cx={HR * 0.68} cy={-8 + olharY} rx={cara === 'espanto' ? 10 : 8} ry={cara === 'espanto' ? 14 : 12} fill={OL} />
          <circle cx={HR * 0.24 + 3} cy={-12 + olharY} r={3} fill="#fff" /><circle cx={HR * 0.68 + 3} cy={-12 + olharY} r={3} fill="#fff" />
        </>
      )}
      <path d={`M${HR * 0.08},${-30 + olharY} q14,-8 26,0 M${HR * 0.54},${-30 + olharY} q14,-8 26,0`} stroke={look.bigode ? OL : look.cabelo} strokeWidth={6} fill="none" strokeLinecap="round" />
      {/* nariz */}
      <ellipse cx={HR * 0.98} cy={14} rx={14} ry={11} fill={P} stroke={OL} strokeWidth={5} />
      {/* boca */}
      {cara === 'ai' || cara === 'espanto' ? <ellipse cx={HR * 0.6} cy={HR * 0.52} rx={14} ry={20} fill="#6B1F1F" stroke={OL} strokeWidth={5} />
        : cara === 'ri' || cara === 'canta' ? <path d={`M${HR * 0.3},${HR * 0.4} Q${HR * 0.62},${HR * (cara === 'canta' ? 0.62 + 0.18 * Math.abs(Math.sin(t * 9)) : 0.85)} ${HR * 0.92},${HR * 0.38} Z`} fill="#6B1F1F" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
          : <path d={`M${HR * 0.36},${HR * 0.44} Q${HR * 0.64},${HR * 0.66} ${HR * 0.9},${HR * 0.42}`} stroke={OL} strokeWidth={6} fill="none" strokeLinecap="round" />}
      {look.bigode && <path d={`M${HR * 0.38},${HR * 0.34} C${HR * 0.5},${HR * 0.2} ${HR * 0.8},${HR * 0.18} ${HR * 1.02},${HR * 0.3} C${HR * 1.08},${HR * 0.4} ${HR * 1.12},${HR * 0.5} ${HR * 1.06},${HR * 0.56} C${HR * 0.9},${HR * 0.42} ${HR * 0.6},${HR * 0.42} ${HR * 0.38},${HR * 0.34} Z`} fill={look.cabelo} stroke={OL} strokeWidth={4} />}
      {look.chapeu && (
        <g transform={`translate(4,${-HR * 0.62}) rotate(-4)`}>
          <ellipse cx={0} cy={0} rx={HR * 1.5} ry={HR * 0.26} fill={look.chapeu} stroke={OL} strokeWidth={OW} />
          <path d={`M${-HR * 0.72},-4 C${-HR * 0.78},-${HR * 0.62} -${HR * 0.6},-${HR * 0.8} 0,-${HR * 0.8} C${HR * 0.6},-${HR * 0.8} ${HR * 0.78},-${HR * 0.62} ${HR * 0.72},-4 Z`} fill={look.chapeu} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
          <rect x={-HR * 0.72} y={-HR * 0.2} width={HR * 1.44} height={HR * 0.13} fill="#8A6A3A" />
          <path d={`M${-HR * 0.62},4 C${-HR * 0.6},${HR * 0.9} ${HR * 0.4},${HR * 1.3} ${HR * 0.7},${HR * 1.1}`} stroke="#6B4226" strokeWidth={4} fill="none" />
        </g>
      )}
      {look.bone && (
        <g transform={`translate(0,${-HR * 0.5})`}>
          <path d={`M${-HR * 0.92},${HR * 0.12} C${-HR * 0.95},-${HR * 0.7} ${HR * 0.95},-${HR * 0.7} ${HR * 0.92},${HR * 0.12} Z`} fill={look.bone} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
          <path d={`M${-HR * 0.8},${HR * 0.08} L${-HR * 1.55},${HR * 0.22} C${-HR * 1.6},${HR * 0.05} ${-HR * 1.3},${-HR * 0.05} ${-HR * 0.85},-${HR * 0.06} Z`} fill={look.bone} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />
          <circle cx={0} cy={-HR * 0.55} r={8} fill="#fff" stroke={OL} strokeWidth={4} />
        </g>
      )}
      {look.flor && !look.trancas && <circle cx={-10} cy={-HR * 0.8} r={14} fill={look.flor} stroke={OL} strokeWidth={4} />}
      {look.flor && look.trancas && <g transform={`translate(${-HR * 0.2},${-HR * 0.82})`}>{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={12 * Math.cos(rad(a))} cy={12 * Math.sin(rad(a))} r={10} fill={look.flor} stroke={OL} strokeWidth={3} />)}<circle r={7} fill="#FFD54F" stroke={OL} strokeWidth={3} /></g>}
    </g>
  );
  const torsoPath = `M-46,${hipY + 8} C-58,${hipY - TOR * 0.5} -52,${sh + 10} -30,${sh} L50,${sh} C70,${sh + 10} 74,${hipY - TOR * 0.5} 62,${hipY + 8} Z`;
  return (
    <g transform={`scale(${(flip ? -1 : 1) * s},${s})`}>
      <ellipse cx={10} cy={4} rx={kid ? 70 : 95} ry={14} fill="rgba(0,0,0,.18)" />
      <g transform={`rotate(${lean} 0 ${hipY})`}>
        {/* braço e perna de trás */}
        <Membro s={manga(far, -22, sh + 22 + breathe)} />
        <Mao x={far.hx} y={far.hy} c={P} r={kid ? 15 : 19} ang={far.t2} />
        <Membro s={segP(L2, -14)} /><Pe L={L2} />
        {/* vestido por baixo da perna da frente? não: o vestido cobre as duas coxas */}
        <Membro s={segP(L1, 14)} /><Pe L={L1} />
        {look.vestido && (
          <path d={`M-40,${sh + 30} L-${kid ? 74 : 80},${hipY + (kid ? 64 : 80) + (correr ? Math.sin(fase * 2) * 6 : 0)} Q12,${hipY + (kid ? 84 : 96)} ${kid ? 96 : 100},${hipY + (kid ? 60 : 76)} L58,${sh + 30} Z`} fill={look.vestido} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
        )}
        {look.vestido && <path d={`M-${kid ? 70 : 76},${hipY + (kid ? 58 : 72)} Q12,${hipY + (kid ? 78 : 90)} ${kid ? 92 : 96},${hipY + (kid ? 54 : 70)}`} stroke="#fff" strokeWidth={8} fill="none" strokeDasharray="4 10" strokeLinecap="round" />}
        {/* tronco */}
        <g transform={`translate(0,${breathe})`}>
          <path d={torsoPath} fill={look.vestido || look.camisa} stroke={OL} strokeWidth={OW} strokeLinejoin="round" />
          {look.listras && <clipPath id="clL"><path d={torsoPath} /></clipPath>}
          {look.listras && <g clipPath="url(#clL)">{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-80} y={sh + 18 + i * 30} width={170} height={14} fill={look.listras} />)}</g>}
          {look.listras && <path d={torsoPath} fill="none" stroke={OL} strokeWidth={OW} strokeLinejoin="round" />}
          {look.colete && <path d={`M-46,${hipY + 4} C-56,${hipY - TOR * 0.5} -50,${sh + 12} -28,${sh + 2} L8,${sh + 4} L-6,${hipY - 30} L-10,${hipY + 4} Z`} fill={look.colete} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />}
          {look.colete && <path d={`M62,${hipY + 4} C72,${hipY - TOR * 0.5} 68,${sh + 12} 50,${sh + 2} L34,${sh + 6} L40,${hipY - 30} L38,${hipY + 4} Z`} fill={look.colete} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />}
          {look.bombacha && <rect x={-50} y={hipY - 22} width={114} height={30} rx={6} fill="#33261D" stroke={OL} strokeWidth={5} />}
          {look.bombacha && <circle cx={22} cy={hipY - 7} r={13} fill="#D8DCE2" stroke={OL} strokeWidth={4} />}
          {look.calcaCurta && <rect x={-50} y={hipY - 20} width={116} height={32} rx={8} fill={look.calca} stroke={OL} strokeWidth={5} />}
          {look.lenco && <path d={`M-14,${sh - 6} L64,${sh - 6} L30,${sh + 66} Z`} fill={look.lenco} stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />}
          {look.lenco && <circle cx={26} cy={sh + 4} r={13} fill={look.lenco} stroke={OL} strokeWidth={5} />}
        </g>
        <Cabeca />
        {/* braço da frente (direito); o Lauro leva a cuia */}
        <Membro s={manga(near, 26, sh + 22 + breathe)} />
        {cuia && (
          <g transform={`translate(${near.hx},${near.hy})`}>
            <line x1={6} y1={-30} x2={22} y2={-92} stroke="#C9CDD2" strokeWidth={8} strokeLinecap="round" />
            <path d="M-34,-26 C-44,20 -26,52 0,54 C26,52 44,20 34,-26 Z" fill="#8A4F25" stroke={OL} strokeWidth={OW - 1} strokeLinejoin="round" />
            <ellipse cx={0} cy={-26} rx={36} ry={10} fill="#C9CDD2" stroke={OL} strokeWidth={5} />
            <ellipse cx={0} cy={-27} rx={26} ry={5} fill="#6E8B3D" />
          </g>
        )}
        <Mao x={near.hx} y={near.hy} c={P} r={kid ? 15 : 19} ang={near.t2} />
      </g>
    </g>
  );
};

/* ---------- o Cusco, de lado, trotando (orelha direita em pé = a de perto; a esquerda dobrada) ---------- */
export const CuscoC: React.FC<{ t: number; fase?: number; trote?: number; s?: number; flip?: boolean; pula?: number; late?: number }> = ({ t, fase = 0, trote = 0, s = 1, flip, pula = 0, late = 0 }) => {
  const c = '#D9953F', d = '#B8762A';
  const leg = (x: number, ph: number, front: boolean, near: boolean) => {
    const a = trote * 30 * Math.sin(ph);
    const k = trote * 40 * Math.max(0, Math.cos(ph));
    const L = perna(x, -64, a, front ? -k : k, 34, 32);
    const seg: Seg[] = [{ x1: x, y1: -64, x2: L.kx, y2: L.ky, w: 22, c: near ? c : d }, { x1: L.kx, y1: L.ky, x2: L.fx, y2: L.fy, w: 18, c: near ? c : d }];
    return <g><Membro s={seg} /><ellipse cx={L.fx + 6} cy={L.fy} rx={14} ry={8} fill={near ? '#FFF5E8' : '#E8D8C4'} stroke={OL} strokeWidth={5} /></g>;
  };
  const by = -Math.abs(Math.sin(fase)) * 10 * trote - pula;
  const tail = Math.sin(t * 13) * 22;
  return (
    <g transform={`scale(${(flip ? -1 : 1) * s},${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={11} fill="rgba(0,0,0,.18)" />
      <g transform={`translate(0,${by})`}>
        {leg(-40, fase + Math.PI, false, false)}{leg(40, fase, true, false)}
        <path d={`M-58,-92 C-80,-${110 + 10} -92,-${140} -86,-${150}`} transform={`rotate(${tail} -58 -92)`} stroke={OL} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M-58,-92 C-80,-${110 + 10} -92,-${140} -86,-${150}`} transform={`rotate(${tail} -58 -92)`} stroke={c} strokeWidth={12} fill="none" strokeLinecap="round" />
        <ellipse cx={0} cy={-88} rx={72} ry={40} fill={c} stroke={OL} strokeWidth={OW} />
        {leg(-34, fase, false, true)}{leg(46, fase + Math.PI, true, true)}
        {/* cabeça */}
        <g transform={`translate(70,${-130 + Math.sin(t * 3) * 3}) rotate(${late ? -12 * late : 0})`}>
          <path d="M-14,-30 C-34,-34 -40,-62 -30,-78 C-20,-64 -14,-50 -6,-36 Z" fill={d} stroke={OL} strokeWidth={5} strokeLinejoin="round" transform="rotate(-25 -14 -30)" />
          <circle r={42} fill={c} stroke={OL} strokeWidth={OW} />
          <ellipse cx={38} cy={14} rx={28} ry={20} fill="#FFF5E8" stroke={OL} strokeWidth={5} />
          <ellipse cx={62} cy={6} rx={10} ry={8} fill={OL} />
          <ellipse cx={16} cy={-10} rx={7} ry={10} fill={OL} /><circle cx={18} cy={-13} r={3} fill="#fff" />
          {late ? <path d="M34,26 Q46,46 58,26 Z" fill="#6B1F1F" stroke={OL} strokeWidth={4} /> : <path d="M40,28 q10,8 20,-2" stroke={OL} strokeWidth={5} fill="none" strokeLinecap="round" />}
          {/* orelha direita em pé */}
          <path d="M-20,-30 L-8,-82 L14,-36 Z" fill={c} stroke={OL} strokeWidth={5} strokeLinejoin="round" />
          <path d="M-12,-38 L-7,-66 L4,-40 Z" fill="#E8A86A" />
        </g>
        {/* lenço mostarda e coração branco */}
        <path d="M44,-118 L96,-100 L60,-66 Z" fill="#D9A021" stroke={OL} strokeWidth={5} strokeLinejoin="round" />
        <path d="M70,-62 c-6,-10 -20,-4 -14,8 l14,12 l14,-12 c6,-12 -8,-18 -14,-8 z" fill="#FFF5E8" stroke={OL} strokeWidth={3} />
      </g>
    </g>
  );
};

/* ---------- quero-quero ---------- */
export const QueroQueroC: React.FC<{ t: number; voa?: number; s?: number; flip?: boolean }> = ({ t, voa = 0, s = 1, flip }) => {
  const asa = voa ? Math.sin(t * 22) * 50 : 0;
  return (
    <g transform={`scale(${(flip ? -1 : 1) * s},${s})`}>
      {!voa && <><line x1={-6} y1={-40} x2={-10} y2={0} stroke="#D96A7A" strokeWidth={5} /><line x1={8} y1={-40} x2={10} y2={0} stroke="#D96A7A" strokeWidth={5} /></>}
      <g transform={`translate(0,${voa ? -10 : Math.max(0, Math.sin(t * 3)) * -2})`}>
        <ellipse cx={0} cy={-56} rx={36} ry={22} fill="#A7ADB3" stroke={OL} strokeWidth={5} />
        <ellipse cx={8} cy={-48} rx={22} ry={12} fill="#fff" />
        <path d="M14,-62 C22,-50 26,-42 18,-36" stroke={OL} strokeWidth={8} fill="none" />
        <circle cx={30} cy={-80} r={17} fill="#A7ADB3" stroke={OL} strokeWidth={5} />
        <path d="M24,-92 L4,-104" stroke={OL} strokeWidth={5} strokeLinecap="round" />
        <circle cx={36} cy={-82} r={4} fill="#C0392B" /><circle cx={36} cy={-82} r={2} fill={OL} />
        <path d="M44,-80 L60,-76 L44,-72 Z" fill="#E57373" stroke={OL} strokeWidth={3} />
        <path d="M-6,-60 L-50,-68 L-30,-50 Z" fill="#7E848A" stroke={OL} strokeWidth={4} strokeLinejoin="round" transform={`rotate(${-asa} -6 -60)`} />
      </g>
    </g>
  );
};
