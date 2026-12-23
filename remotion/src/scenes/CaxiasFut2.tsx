import React from 'react';
import { MUST, clamp, pop, easeOut, lerp } from '../lib';
import { GRENA, GRENA_C, BRANCO } from './CaxiasFut';

/* #019 v2 (23/12): quadros novos. Clubes só com NOME e CORES; nada de escudo, logo ou rosto de jogador. Sem emoji (pedido de 21/12). */
const FONT = 'Montserrat, sans-serif';
export const AZUL_GR = '#1E88E5', VERDE_JU = '#1B7A3A';
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number; w?: number; ls?: number }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1, w = 900, ls = 0 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={w} opacity={o} letterSpacing={ls}>{children}</text>
);
const Painel: React.FC<{ w: number; h: number; borda?: string; children: React.ReactNode }> = ({ w, h, borda = MUST, children }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={36} fill="rgba(14,12,20,.94)" stroke={borda} strokeWidth={8} />
    {children}
  </g>
);

/* Ficha: título + linhas que entram na palavra certa (cada linha: faixa colorida + texto grande + texto pequeno) */
export type Linha = { at: number; big: string; small?: string; cor?: string };
export const Ficha: React.FC<{ t: number; a: number; titulo: string; cor?: string; linhas: Linha[]; fonte: string; h?: number }> = ({ t, a, titulo, cor = MUST, linhas, fonte, h = 660 }) => {
  const k = pop(t, a + 0.05, 0.3);
  const top = -h / 2 + 120;
  return (
    <Painel w={940} h={h} borda={cor}>
      <g transform={`translate(0,${-h / 2 + 70}) scale(${k})`}><T x={0} y={14} s={40} c={cor} ls={4}>{titulo}</T></g>
      {linhas.map((l, i) => {
        const p = easeOut(clamp((t - l.at) / 0.35));
        if (p <= 0) return null;
        const y = top + i * 150 + 40;
        return (
          <g key={i} transform={`translate(${(1 - p) * -120},${y})`} opacity={p}>
            <rect x={-430} y={-58} width={18} height={116} rx={6} fill={l.cor ?? cor} />
            <T x={-390} y={l.small ? 6 : 22} s={l.big.length > 22 ? 46 : 58} a="start">{l.big}</T>
            {l.small && <T x={-390} y={50} s={30} a="start" c={l.cor ?? cor} w={800}>{l.small}</T>}
          </g>
        );
      })}
      <T x={0} y={h / 2 - 26} s={24} o={0.65} w={700}>{fonte}</T>
    </Painel>
  );
};

/* Placar que vira gol a gol: cada número sobe com um "tranco" */
export const PlacarGols: React.FC<{ t: number; a: number; rotulo: string; casa: [string, string, string]; fora: [string, string, string]; golsCasa: number[]; golsFora?: number[]; selo?: string; seloT?: number; fonte: string }> = ({ t, a, rotulo, casa, fora, golsCasa, golsFora = [], selo, seloT = 1e9, fonte }) => {
  const k = pop(t, a, 0.3);
  const cnt = (g: number[]) => g.filter((x) => t >= x).length;
  const bump = (g: number[]) => Math.max(0, ...g.map((x) => (t >= x && t < x + 0.35 ? 1 - (t - x) / 0.35 : 0)));
  return (
    <Painel w={940} h={640}>
      <T x={0} y={-245} s={34} c={MUST} ls={3}>{rotulo}</T>
      <g transform={`scale(${k})`}>
        {([[-235, casa, golsCasa], [235, fora, golsFora]] as [number, [string, string, string], number[]][]).map(([x, [nome, c1, c2], g], i) => (
          <g key={i} transform={`translate(${x},-40)`}>
            <rect x={-205} y={-125} width={410} height={88} rx={20} fill={c1} stroke={c2} strokeWidth={6} />
            <T x={0} y={-66} s={42}>{nome}</T>
            <g transform={`translate(0,90) scale(${1 + 0.35 * bump(g)})`}><T x={0} y={45} s={190} c={bump(g) > 0 ? MUST : '#fff'}>{cnt(g)}</T></g>
          </g>
        ))}
        <T x={0} y={70} s={80} o={0.7}>×</T>
      </g>
      {t > seloT && selo && (
        <g transform={`translate(0,215) scale(${pop(t, seloT, 0.3)}) rotate(-3)`}>
          <rect x={-340} y={-48} width={680} height={92} rx={24} fill={GRENA} stroke={MUST} strokeWidth={6} />
          <T x={0} y={14} s={42}>{selo}</T>
        </g>
      )}
      <T x={0} y={298} s={24} o={0.65} w={700}>{fonte}</T>
    </Painel>
  );
};

/* Pênalti em câmera lenta: gol, goleiro de grená (silhueta genérica), bola. Ajeita → corre → bate → DEFENDEU */
export const StagePenalti: React.FC<{ t: number; a: number; ajeita: number; corre: number; bate: number; pegou: number }> = ({ t, a, ajeita, corre, bate, pegou }) => {
  const k = pop(t, a, 0.3);
  const z = 1 + 0.18 * clamp((t - a) / (pegou - a)); // aproxima devagar
  const voo = easeOut(clamp((t - bate) / (pegou - bate - 0.1)));
  const bx = lerp(0, -230, voo), by = lerp(250, -40, voo), bs = lerp(1, 0.62, voo);
  const pulo = easeOut(clamp((t - (bate + 0.15)) / 0.55));
  const gk = { x: lerp(0, -175, pulo), y: lerp(40, 0, pulo), r: lerp(0, -62, pulo) };
  const def = t >= pegou;
  const tremor = t > ajeita && t < bate ? Math.sin(t * 40) * 2 : 0;
  return (
    <Painel w={940} h={680} borda={GRENA_C}>
      <g transform={`scale(${k * z}) translate(${tremor},0)`}>
        {/* gramado e gol */}
        <rect x={-440} y={110} width={880} height={210} fill="#1F6B34" opacity={0.85} />
        <ellipse cx={0} cy={250} rx={18} ry={7} fill="#fff" opacity={0.8} />
        <g stroke="#fff" strokeWidth={10} fill="none">
          <path d="M-330,120 L-330,-190 L330,-190 L330,120" />
        </g>
        <g stroke="#fff" strokeWidth={2} opacity={0.35}>
          {Array.from({ length: 12 }).map((_, i) => <line key={'v' + i} x1={-330 + i * 60} y1={-190} x2={-330 + i * 60} y2={120} />)}
          {Array.from({ length: 6 }).map((_, i) => <line key={'h' + i} x1={-330} y1={-190 + i * 55} x2={330} y2={-190 + i * 55} />)}
        </g>
        {/* goleiro: silhueta com camisa grená */}
        <g transform={`translate(${gk.x},${gk.y}) rotate(${gk.r})`}>
          <circle cx={0} cy={-120} r={30} fill="#E6B98F" />
          <rect x={-42} y={-88} width={84} height={110} rx={22} fill={GRENA} stroke="#fff" strokeWidth={4} />
          <rect x={-36} y={20} width={30} height={90} rx={12} fill="#111" />
          <rect x={6} y={20} width={30} height={90} rx={12} fill="#111" />
          <path d={`M-40,-70 L${-110 - pulo * 30},${-150 - pulo * 40}`} stroke={GRENA} strokeWidth={26} strokeLinecap="round" />
          <path d={`M40,-70 L${110 - pulo * 60},${-150 - pulo * 10}`} stroke={GRENA} strokeWidth={26} strokeLinecap="round" />
          <circle cx={-110 - pulo * 30} cy={-150 - pulo * 40} r={18} fill="#F2C230" />
          <circle cx={110 - pulo * 60} cy={-150 - pulo * 10} r={18} fill="#F2C230" />
        </g>
        {/* bola */}
        <g transform={`translate(${bx},${by}) scale(${bs})`}>
          <circle r={30} fill="#fff" stroke="#111" strokeWidth={4} />
          <path d="M-10,-12 L10,-12 L16,6 L0,18 L-16,6 Z" fill="#111" />
        </g>
        {/* etapas */}
        <T x={0} y={-230} s={36} c={MUST} ls={4}>{t < corre ? 'AJEITOU A BOLA…' : t < bate ? 'CORREU…' : t < pegou ? 'BATEU…' : ''}</T>
      </g>
      {def && (
        <g transform={`translate(0,-10) scale(${pop(t, pegou, 0.25)}) rotate(-6)`}>
          <rect x={-330} y={-70} width={660} height={140} rx={26} fill={GRENA} stroke={MUST} strokeWidth={8} />
          <T x={0} y={26} s={84}>DEFENDEU!</T>
        </g>
      )}
      <T x={0} y={318} s={24} o={0.65} w={700}>fonte: Jornal do Comércio · Goal Brasil</T>
    </Painel>
  );
};
export { GRENA, BRANCO };
