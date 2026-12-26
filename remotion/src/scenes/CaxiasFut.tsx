import React from 'react';
import { MUST, clamp, pop, easeOut, lerp } from '../lib';

/* #019 — Quarta do futebol: SER Caxias, o Flamengo da Serra e o título de 2000 sobre o Grêmio.
   Regra do canal: clube só com NOME e CORES. Sem escudo, sem logo, sem foto de jogador. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
export const GRENA = '#7B1E2B', GRENA_C = '#A8323F', AZUL_CX = '#1D3F8F', BRANCO = '#FFFFFF';
export const CORES_CAXIAS = [GRENA, BRANCO, GRENA_C, AZUL_CX, GRENA, '#E0B0B5'];
const AZUL_GR = '#1E88E5', PRETO = '#111111', VERDE = '#1B7A3A';

const Painel: React.FC<{ w: number; h: number; children: React.ReactNode; borda?: string }> = ({ w, h, children, borda = MUST }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="rgba(20,16,12,.93)" stroke={borda} strokeWidth={8} />
    {children}
  </g>
);
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number; w?: number }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1, w = 900 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={w} opacity={o}>{children}</text>
);
const Fonte: React.FC<{ y: number; children: React.ReactNode }> = ({ y, children }) => <T x={0} y={y} s={24} o={0.7} w={700}>{children}</T>;

/* camiseta lisa só com as cores (sem escudo) */
const Camisa: React.FC<{ x: number; y: number; s?: number; c1: string; c2: string; listras?: boolean }> = ({ x, y, s = 1, c1, c2, listras }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-60,-80 L-25,-95 Q0,-75 25,-95 L60,-80 L95,-40 L68,-15 L55,-28 L55,90 L-55,90 L-55,-28 L-68,-15 L-95,-40 Z" fill={c1} stroke="#fff" strokeWidth={5} />
    {listras && [-30, 0, 30].map((dx) => <rect key={dx} x={dx - 8} y={-85} width={16} height={175} fill={c2} opacity={0.9} />)}
    {!listras && <path d="M-25,-95 Q0,-75 25,-95" fill="none" stroke={c2} strokeWidth={10} />}
  </g>
);

/* 1) 1935: nasce como Grêmio Esportivo Flamengo → as cores (virada: o grená cresce) */
export const StageFlamengo: React.FC<{ t: number; a: number; nomeT: number; grenaT: number }> = ({ t, a, nomeT, grenaT }) => {
  const k = pop(t, a + 0.1, 0.3), n = pop(t, nomeT, 0.3), g = easeOut(clamp((t - grenaT) / 0.6));
  return (
    <Painel w={920} h={640} borda={GRENA_C}>
      <g transform={`translate(0,-190) scale(${k})`}><T x={0} y={20} s={130} c={MUST}>1935</T></g>
      <g transform={`translate(0,-50) scale(${n})`} opacity={clamp(n)}>
        <T x={0} y={0} s={36} o={0.8}>NASCEU COM O NOME DE</T>
        <T x={0} y={60} s={58}>"FLAMENGO" 😮</T>
      </g>
      <g transform="translate(0,120)">
        {[[GRENA, -200, 1 + g * 0.6], [AZUL_CX, 0, 1 - g * 0.25], [BRANCO, 200, 1 - g * 0.25]].map(([c, x, s], i) => (
          <g key={i} transform={`translate(${(x as number) * (1 - g * 0.15)},0) scale(${(s as number) * clamp((t - nomeT - 0.4 - i * 0.15) / 0.3)})`}>
            <circle r={62} fill={c as string} stroke="#fff" strokeWidth={5} />
          </g>
        ))}
        {g > 0.3 && <g transform={`translate(-200,0) scale(${pop(t, grenaT + 0.2, 0.3)})`}><T x={0} y={14} s={34}>GRENÁ</T></g>}
      </g>
      <Fonte y={300}>fonte: Gazeta do Povo, a partir do site oficial do clube</Fonte>
    </Painel>
  );
};

/* 2) Ca-Ju: 1971 juntos (Associação Caxias de Futebol) → 1975 cada um pro seu lado */
export const StageCaJu: React.FC<{ t: number; a: number; juntaT: number; separaT: number }> = ({ t, a, juntaT, separaT }) => {
  const k = pop(t, a + 0.1, 0.3);
  const j = easeOut(clamp((t - juntaT) / 0.8)) * (1 - easeOut(clamp((t - separaT) / 0.8)));
  const dx = lerp(220, 60, j);
  return (
    <Painel w={920} h={620}>
      <T x={0} y={-230} s={40} c={MUST}>{t < juntaT ? '⚔️ O CLÁSSICO CA-JU' : t < separaT ? '🤝 1971: UM TIME SÓ' : '👋 1975: CADA UM PRO SEU LADO'}</T>
      <g transform={`translate(0,20) scale(${k})`}>
        <Camisa x={-dx} y={0} s={1.25} c1={GRENA} c2={BRANCO} />
        <Camisa x={dx} y={0} s={1.25} c1={VERDE} c2={BRANCO} />
        <T x={-dx - 40 * (1 - j)} y={175} s={34} o={1 - j}>CAXIAS</T>
        <T x={dx + 40 * (1 - j)} y={175} s={34} o={1 - j}>JUVENTUDE</T>
        {j > 0.6 && <T x={0} y={180} s={30} o={clamp((j - 0.6) / 0.3)}>ASSOCIAÇÃO CAXIAS DE FUTEBOL</T>}
      </g>
      <Fonte y={290}>fonte: Gazeta do Povo · Wikipédia (SER Caxias)</Fonte>
    </Painel>
  );
};

/* 3) Placar da final (só nomes e cores) com selo opcional */
export const PlacarFinal: React.FC<{ t: number; at: number; rotulo: string; casa: [string, string, string]; fora: [string, string, string]; gc: number; gf: number; selo?: string; seloT?: number; fonte: string }> = ({ t, at, rotulo, casa, fora, gc, gf, selo, seloT = 1e9, fonte }) => {
  const k = pop(t, at, 0.3);
  const n = (v: number, d: number) => Math.round(v * clamp((t - at - d) / 0.9));
  return (
    <Painel w={920} h={620}>
      <T x={0} y={-235} s={34} c={MUST}>{rotulo}</T>
      <g transform={`scale(${k})`}>
        {[[-230, casa], [230, fora]].map(([x, [nome, c1, c2]]: any, i) => (
          <g key={i} transform={`translate(${x},-40)`}>
            <rect x={-200} y={-120} width={400} height={86} rx={20} fill={c1} stroke={c2} strokeWidth={6} />
            <T x={0} y={-62} s={40}>{nome}</T>
            <T x={0} y={120} s={180}>{i === 0 ? n(gc, 0.2) : n(gf, 0.2)}</T>
          </g>
        ))}
        <T x={0} y={60} s={80} o={0.7}>×</T>
      </g>
      {t > seloT && selo && (
        <g transform={`translate(0,205) scale(${pop(t, seloT, 0.3)}) rotate(-3)`}>
          <rect x={-330} y={-48} width={660} height={92} rx={24} fill={GRENA} stroke={MUST} strokeWidth={6} />
          <T x={0} y={14} s={40}>{selo}</T>
        </g>
      )}
      <Fonte y={290}>{fonte}</Fonte>
    </Painel>
  );
};
export const TIME_CAXIAS: [string, string, string] = ['CAXIAS', GRENA, BRANCO];
export const TIME_GREMIO: [string, string, string] = ['GRÊMIO', AZUL_GR, PRETO];

/* 4) O técnico era o Tite → 1º Gauchão (troféu genérico) → faltou vinho 🍷 */
export const StageTite: React.FC<{ t: number; a: number; tacaT: number; vinhoT: number }> = ({ t, a, tacaT, vinhoT }) => {
  const k = pop(t, a + 0.1, 0.3), c = pop(t, tacaT, 0.35), v = pop(t, vinhoT, 0.3);
  return (
    <Painel w={920} h={640} borda={GRENA_C}>
      <g transform={`translate(0,-205) scale(${k})`}>
        <rect x={-300} y={-50} width={600} height={96} rx={26} fill={GRENA} stroke="#fff" strokeWidth={5} />
        <T x={0} y={16} s={44}>📋 TÉCNICO: TITE</T>
      </g>
      <g transform={`translate(0,30) scale(${c})`} opacity={clamp(c)}>
        <T x={0} y={40} s={170}>🏆</T>
        <T x={0} y={120} s={48} c={MUST}>1º GAUCHÃO DO CAXIAS</T>
      </g>
      {t > vinhoT && (
        <g transform={`translate(0,235) scale(${v}) rotate(-3)`}>
          <T x={0} y={0} s={40}>🍷 FALTOU VINHO NA SERRA! 🍷</T>
        </g>
      )}
      <Fonte y={300}>fonte: Jornal do Comércio · Goal Brasil</Fonte>
    </Painel>
  );
};
