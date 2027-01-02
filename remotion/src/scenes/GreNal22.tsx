import React from 'react';
import { MUST, clamp, pop, easeOut } from '../lib';

/* #022 — Quarta do futebol: Grêmio ou Inter, quem é melhor? Duelo de títulos, competição por competição.
   Regra do canal: clube só com NOME e CORES. Sem escudo, sem logo, sem foto de jogador. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
export const AZUL_GR = '#1E88E5', PRETO = '#111111', BRANCO = '#FFFFFF', VERMELHO = '#D32F2F', VERM_C = '#EF5350';
export const CORES_GRENAL = [AZUL_GR, PRETO, BRANCO, VERMELHO, BRANCO, VERM_C, AZUL_GR, VERMELHO];

const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number; w?: number; stroke?: string }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1, w = 900, stroke }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={w} opacity={o}
    stroke={stroke} strokeWidth={stroke ? s * 0.14 : 0} paintOrder="stroke fill">{children}</text>
);

/* faixa com as cores do clube (sem escudo) */
const Faixa: React.FC<{ x: number; y: number; w: number; h: number; cores: string[] }> = ({ x, y, w, h, cores }) => (
  <g>
    {cores.map((c, i) => <rect key={i} x={x + (i * w) / cores.length} y={y} width={w / cores.length + 1} height={h} fill={c} />)}
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#fff" strokeWidth={4} />
  </g>
);
const G_CORES = [AZUL_GR, PRETO, AZUL_GR, BRANCO, AZUL_GR, PRETO, AZUL_GR];
const I_CORES = [VERMELHO, BRANCO, VERMELHO, BRANCO, VERMELHO];

const Taca: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`} opacity={o}>
    <path d="M-26,-40 L26,-40 Q26,0 0,8 Q-26,0 -26,-40 Z" fill="#F2C94C" stroke="#8a6a12" strokeWidth={3} />
    <path d="M-26,-34 Q-42,-30 -36,-14 Q-32,-6 -20,-8 M26,-34 Q42,-30 36,-14 Q32,-6 20,-8" fill="none" stroke="#F2C94C" strokeWidth={5} />
    <rect x={-5} y={6} width={10} height={14} fill="#D9A021" />
    <rect x={-18} y={20} width={36} height={9} rx={3} fill="#8a6a12" />
  </g>
);

/* Duelo de uma competição: números contam, as taças caem, quem leva acende e o outro apaga.
   vence: 'G' | 'I' | 'E' (empate). Anos só quando cabem. */
export const StageDuelo: React.FC<{
  t: number; a: number; titulo: string; g: number; i: number; gAnos?: string; iAnos?: string; gT: number; iT: number; vence: 'G' | 'I' | 'E'; vT: number; fonte: string; tacas?: boolean; extra?: string; extraT?: number;
}> = ({ t, a, titulo, g, i, gAnos, iAnos, gT, iT, vence, vT, fonte, tacas = true, extra, extraT = 0 }) => {
  const k = pop(t, a + 0.05, 0.3);
  const cnt = (n: number, at: number) => Math.round(n * easeOut(clamp((t - at) / (n > 8 ? 1.1 : 0.5))));
  const v = clamp((t - vT) / 0.35);
  const dimG = vence === 'I' ? 1 - 0.45 * v : 1, dimI = vence === 'G' ? 1 - 0.45 * v : 1;
  const col = (side: 'G' | 'I', x: number, n: number, at: number, anos?: string, cores?: string[], dim = 1) => {
    const p = pop(t, at, 0.3);
    const ganha = (vence === side || vence === 'E') && v > 0;
    return (
      <g transform={`translate(${x},0)`} opacity={dim}>
        <Faixa x={-190} y={-200} w={380} h={34} cores={cores!} />
        <T x={0} y={-118} s={54}>{side === 'G' ? 'GRÊMIO' : 'INTER'}</T>
        <g transform={`translate(0,40) scale(${t < at ? 0 : p})`}>
          <T x={0} y={40} s={190} c={ganha ? MUST : '#fff'} stroke="#2A1A0A">{cnt(n, at)}</T>
        </g>
        {tacas && n <= 5 && Array.from({ length: n }).map((_, j) => {
          const tj = at + 0.12 * j;
          const dy = (1 - easeOut(clamp((t - tj) / 0.3))) * -80;
          const w = (n - 1) * 62;
          return <Taca key={j} x={-w / 2 + j * 62} y={150 + dy} s={0.9} o={clamp((t - tj) / 0.15)} />;
        })}
        {anos && <T x={0} y={tacas && n <= 5 ? 218 : 160} s={30} o={0.85 * clamp((t - at - 0.3) / 0.3)} w={800}>{anos}</T>}
        {ganha && vence !== 'E' && (
          <g transform={`translate(${side === 'G' ? -200 : 200},-128) scale(${pop(t, vT, 0.3)})`}><T x={0} y={0} s={52}>👑</T></g>
        )}
      </g>
    );
  };
  return (
    <g transform={`scale(${k})`}>
      <rect x={-490} y={-390} width={980} height={760} rx={44} fill="rgba(16,14,20,.94)" stroke={MUST} strokeWidth={8} />
      <T x={0} y={-312} s={54} c={MUST}>{titulo}</T>
      {col('G', -235, g, gT, gAnos, G_CORES, dimG)}
      {col('I', 235, i, iT, iAnos, I_CORES, dimI)}
      <T x={0} y={60} s={60} o={0.7}>×</T>
      {vence === 'E' && v > 0 && (
        <g transform={`translate(0,-30) rotate(-8) scale(${pop(t, vT, 0.3)})`}>
          <rect x={-170} y={-50} width={340} height={80} rx={18} fill={MUST} stroke="#fff" strokeWidth={5} />
          <T x={0} y={8} s={50} c="#1E1B18">EMPATE!</T>
        </g>
      )}
      {extra && t > extraT && (
        <g transform={`translate(0,280) scale(${pop(t, extraT, 0.3)})`}>
          <rect x={-330} y={-38} width={660} height={62} rx={30} fill={VERMELHO} stroke="#fff" strokeWidth={4} />
          <T x={0} y={8} s={32}>{extra}</T>
        </g>
      )}
      <T x={0} y={345} s={23} o={0.65} w={700}>{fonte}</T>
    </g>
  );
};

/* Placar geral fixo no alto: rodadas ganhas. Vira com "flip" quando muda. */
export const PlacarGeral: React.FC<{ t: number; g: number; i: number; gMudou: number; iMudou: number; brilho?: number }> = ({ t, g, i, gMudou, iMudou, brilho = 0 }) => {
  const flip = (at: number) => (t > at && t < at + 0.35 ? Math.abs(Math.cos(((t - at) / 0.35) * Math.PI)) : 1);
  const bump = (at: number) => 1 + 0.25 * Math.max(0, 1 - Math.abs(t - at - 0.2) / 0.25);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 0, fontFamily: FONT, fontWeight: 900, borderRadius: 26, overflow: 'hidden', border: `5px solid ${brilho ? MUST : '#fff'}`, boxShadow: '0 10px 30px rgba(0,0,0,.45)' }}>
      <div style={{ background: AZUL_GR, borderBottom: `8px solid ${PRETO}`, color: '#fff', fontSize: 40, padding: '10px 22px', textShadow: '0 2px 4px #000' }}>GRÊMIO</div>
      <div style={{ background: '#15121A', color: '#fff', fontSize: 62, padding: '0 18px', display: 'flex', gap: 14, alignItems: 'center' }}>
        <span style={{ display: 'inline-block', transform: `scaleY(${flip(gMudou)}) scale(${bump(gMudou)})`, color: MUST }}>{g}</span>
        <span style={{ fontSize: 40, opacity: 0.7 }}>×</span>
        <span style={{ display: 'inline-block', transform: `scaleY(${flip(iMudou)}) scale(${bump(iMudou)})`, color: MUST }}>{i}</span>
      </div>
      <div style={{ background: VERMELHO, borderBottom: `8px solid ${BRANCO}`, color: '#fff', fontSize: 40, padding: '10px 22px', textShadow: '0 2px 4px #000' }}>INTER</div>
    </div>
  );
};
