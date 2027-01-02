import React from 'react';
import { MUST, clamp, pop, easeOut } from '../lib';

/* #013 — Gre-Nal na última rodada (os dois na zona de rebaixamento).
   Regra do canal: clubes só com NOME e CORES. Sem escudo, sem logo, sem jogador. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
export const AZUL = '#1E88E5', PRETO = '#111', VERMELHO = '#D32F2F';

/* faixa de cores do clube (só cores) */
const Cores: React.FC<{ x: number; y: number; w?: number; h?: number; cores: string[] }> = ({ x, y, w = 70, h = 70, cores }) => (
  <g transform={`translate(${x},${y})`}>
    <clipPath id={`cl${cores.join('').replace(/#/g, '')}${x}${y}`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} /></clipPath>
    <g clipPath={`url(#cl${cores.join('').replace(/#/g, '')}${x}${y})`}>
      {cores.map((c, i) => <rect key={i} x={-w / 2 + (i * w) / cores.length} y={-h / 2} width={w / cores.length + 1} height={h} fill={c} />)}
    </g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={14} fill="none" stroke="#fff" strokeWidth={4} />
  </g>
);
export const CORES_GREMIO = [AZUL, PRETO, '#fff', AZUL];
export const CORES_INTER = [VERMELHO, '#fff', VERMELHO];

const Painel: React.FC<{ w: number; h: number; children: React.ReactNode; borda?: string }> = ({ w, h, children, borda = MUST }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="rgba(20,16,12,.93)" stroke={borda} strokeWidth={8} />
    {children}
  </g>
);
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={900} opacity={o}>{children}</text>
);

/* 1) Os dois na zona de rebaixamento, 41 pontos cada (contador com virada) */
export const MetricZ4: React.FC<{ t: number; a: number; interT: number; pontosT: number }> = ({ t, a, interT, pontosT }) => {
  const k1 = pop(t, a + 0.1, 0.3), k2 = pop(t, interT, 0.3);
  const n = Math.round(41 * easeOut(clamp((t - pontosT + 0.2) / 0.9)));
  const z = t > a + 0.5 ? 1 + 0.06 * Math.sin((t - a) * 7) : 1;
  const Linha = ({ y, nome, cores, k }: { y: number; nome: string; cores: string[]; k: number }) => (
    <g transform={`translate(0,${y}) scale(${k})`} opacity={clamp(k)}>
      <rect x={-400} y={-62} width={800} height={124} rx={26} fill="rgba(198,40,40,.22)" stroke="#E53935" strokeWidth={4} />
      <Cores x={-320} y={0} cores={cores} />
      <T x={-260} y={20} s={58} a="start">{nome}</T>
      <T x={330} y={20} s={62} c={MUST} a="end">{t >= pontosT - 0.2 ? n : '–'}</T>
      <T x={378} y={20} s={30} c={MUST} a="end">pts</T>
    </g>
  );
  return (
    <Painel w={900} h={560} borda="#E53935">
      <g transform={`scale(${z})`}>
        <rect x={-330} y={-250} width={660} height={78} rx={20} fill="#C62828" />
        <T x={0} y={-196} s={40}>⬇️ ZONA DE REBAIXAMENTO</T>
      </g>
      <Linha y={-60} nome="GRÊMIO" cores={CORES_GREMIO} k={k1} />
      <Linha y={100} nome="INTER" cores={CORES_INTER} k={k2} />
      <T x={0} y={232} s={24} o={0.75}>Brasileirão 2026, antes da 38ª rodada · fonte: tabela da CBF</T>
    </Painel>
  );
};

/* 2) Linha do tempo dos rebaixamentos + "JUNTOS? NUNCA." (virada) */
export const MetricQuedas: React.FC<{ t: number; a: number; anos: { ano: string; at: number; inter?: boolean }[]; nuncaT: number }> = ({ t, a, anos, nuncaT }) => {
  const xs = [-330, -110, 110, 330];
  const linhaK = easeOut(clamp((t - a) / 0.6));
  const nk = pop(t, nuncaT, 0.3);
  return (
    <Painel w={900} h={560}>
      <T x={0} y={-190} s={44} c={MUST}>QUANDO CADA UM CAIU</T>
      <line x1={-400} y1={0} x2={-400 + 800 * linhaK} y2={0} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.85} />
      {anos.map((x, i) => {
        const k = pop(t, x.at, 0.3);
        const cor = x.inter ? VERMELHO : AZUL;
        return (
          <g key={x.ano} transform={`translate(${xs[i]},0) scale(${k})`} opacity={clamp(k)}>
            <circle r={34} fill={cor} stroke="#fff" strokeWidth={6} />
            <T x={0} y={-60} s={50}>{x.ano}</T>
            <T x={0} y={92} s={30} c={x.inter ? '#FF8A80' : '#90CAF9'}>{x.inter ? 'INTER' : 'GRÊMIO'}</T>
          </g>
        );
      })}
      {t >= nuncaT - 0.05 && (
        <g transform={`translate(0,190) rotate(-4) scale(${nk})`}>
          <rect x={-370} y={-52} width={740} height={92} rx={18} fill="rgba(20,16,12,.9)" stroke="#E53935" strokeWidth={8} />
          <T x={0} y={14} s={48} c="#FF5252">OS DOIS JUNTOS? NUNCA.</T>
        </g>
      )}
    </Painel>
  );
};

/* 3) Os jogos de hoje, 21h30 */
export const StageJogos: React.FC<{ t: number; a: number; gremioT: number; interT: number }> = ({ t, a, gremioT, interT }) => {
  const Jogo = ({ y, k, c1, n1, c2, n2, onde }: { y: number; k: number; c1: string[]; n1: string; c2: string[]; n2: string; onde: string }) => (
    <g transform={`translate(0,${y}) scale(${k})`} opacity={clamp(k)}>
      <rect x={-410} y={-80} width={820} height={160} rx={28} fill="rgba(255,255,255,.07)" stroke="rgba(255,255,255,.5)" strokeWidth={3} />
      <Cores x={-350} y={-14} w={56} h={56} cores={c1} />
      <T x={-310} y={4} s={44} a="start">{n1}</T>
      <T x={0} y={4} s={40} c={MUST}>×</T>
      <T x={310} y={4} s={44} a="end">{n2}</T>
      <Cores x={350} y={-14} w={56} h={56} cores={c2} />
      <T x={0} y={58} s={28} o={0.8}>📍 {onde}</T>
    </g>
  );
  return (
    <Painel w={900} h={600}>
      <g transform={`scale(${pop(t, a + 0.05, 0.3)})`}>
        <T x={0} y={-210} s={52} c={MUST}>🌙 HOJE · 21h30</T>
      </g>
      <Jogo y={-50} k={pop(t, gremioT, 0.3)} c1={CORES_GREMIO} n1="GRÊMIO" c2={['#F9D71C', '#1B8A3A', '#F9D71C']} n2="MIRASSOL" onde="ARENA · PORTO ALEGRE" />
      <Jogo y={150} k={pop(t, interT, 0.3)} c1={['#1565C0', '#fff', '#1565C0']} n1="CRUZEIRO" c2={CORES_INTER} n2="INTER" onde="MINEIRÃO · BELO HORIZONTE" />
      <T x={0} y={274} s={22} o={0.7}>38ª rodada do Brasileirão · quarta, 2/12</T>
    </Painel>
  );
};

/* 4) O que precisam */
export const StagePrecisam: React.FC<{ t: number; a: number; vencerT: number; outrosT: number }> = ({ t, a, vencerT, outrosT }) => {
  const k1 = pop(t, vencerT, 0.3), k2 = pop(t, outrosT, 0.3);
  return (
    <Painel w={860} h={520}>
      <g transform={`scale(${pop(t, a + 0.05, 0.3)})`}>
        <Cores x={-90} y={-170} w={60} h={60} cores={CORES_GREMIO} />
        <Cores x={90} y={-170} w={60} h={60} cores={CORES_INTER} />
        <T x={0} y={-155} s={40}>+</T>
      </g>
      <g transform={`translate(0,-20) scale(${k1})`} opacity={clamp(k1)}>
        <rect x={-340} y={-58} width={680} height={110} rx={24} fill="#2E7D32" stroke="#fff" strokeWidth={5} />
        <T x={0} y={18} s={58}>✅ PRECISAM VENCER</T>
      </g>
      <g transform={`translate(0,130) scale(${k2})`} opacity={clamp(k2)}>
        <rect x={-340} y={-50} width={680} height={96} rx={24} fill={MUST} stroke="#fff" strokeWidth={5} />
        <T x={0} y={14} s={44} c="#1E1B18">👀 E SECAR OS OUTROS JOGOS</T>
      </g>
    </Painel>
  );
};
