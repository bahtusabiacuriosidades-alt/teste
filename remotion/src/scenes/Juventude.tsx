import React from 'react';
import { MUST, clamp, pop, easeOut, lerp } from '../lib';
import { RS } from './Mate';

/* #014 — Juventude: história, origem do nome e do apelido "Papo".
   Regra do canal: clube só com NOME e CORES. Sem escudo, sem logo, sem jogador. O papagaio/periquito é desenho nosso, genérico. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
export const VERDE = '#1B7A3A', VERDE_C = '#43A047', BRANCO = '#FFFFFF';
export const CORES_JUVENTUDE = [VERDE, BRANCO, VERDE_C, BRANCO, VERDE, '#A5D6A7'];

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

/* bonequinho simples (rapaz de 1910): chapéu, terno; aliança opcional */
const Boneco: React.FC<{ x: number; y: number; s?: number; cor?: string; anel?: boolean }> = ({ x, y, s = 1, cor = '#5D4037', anel }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-20} y={-14} width={40} height={62} rx={14} fill={cor} />
    <circle cx={0} cy={-34} r={18} fill="#E0B48C" />
    <rect x={-22} y={-58} width={44} height={10} rx={4} fill="#2B2B2B" />
    <rect x={-13} y={-72} width={26} height={18} rx={5} fill="#2B2B2B" />
    {anel && <g transform="translate(30,-40)"><circle r={13} fill="none" stroke="#FFD54F" strokeWidth={6} /><circle cx={0} cy={-14} r={5} fill="#B3E5FC" /></g>}
  </g>
);

/* 1) O racha no Clube Juvenil: casados de um lado, solteiros saem e fundam o Recreio da Juventude (1912) */
export const StageRacha: React.FC<{ t: number; a: number; saiT: number; recreioT: number }> = ({ t, a, saiT, recreioT }) => {
  const k = pop(t, a + 0.1, 0.3);
  const sai = easeOut(clamp((t - saiT) / 0.9));
  const rec = pop(t, recreioT, 0.3);
  return (
    <Painel w={920} h={600}>
      <g transform={`scale(${k})`}>
        <rect x={-300} y={-262} width={600} height={74} rx={18} fill="#6D4C41" />
        <T x={0} y={-212} s={42}>🏠 CLUBE JUVENIL</T>
      </g>
      {/* casados ficam */}
      {[-330, -250, -170].map((x, i) => <Boneco key={i} x={x} y={40} anel cor="#455A64" />)}
      <T x={-250} y={150} s={34} c="#B0BEC5">CASADOS</T>
      {/* solteiros saem pra direita */}
      <g transform={`translate(${lerp(0, 150, sai)},0)`}>
        {[90, 170, 250].map((x, i) => <Boneco key={i} x={x} y={40 - Math.abs(Math.sin((t - saiT) * 8 + i)) * 12 * (sai > 0 && sai < 1 ? 1 : 0)} cor={VERDE} />)}
        <T x={170} y={150} s={34} c="#A5D6A7">SOLTEIROS</T>
      </g>
      {/* raio da briga */}
      <T x={-40} y={20} s={70} o={clamp((t - a - 0.4) / 0.3) * (1 - sai * 0.6)}>💢</T>
      <g transform={`translate(0,232) scale(${rec})`} opacity={clamp(rec)}>
        <rect x={-380} y={-50} width={760} height={92} rx={24} fill={VERDE} stroke="#fff" strokeWidth={5} />
        <T x={0} y={14} s={44}>RECREIO DA JUVENTUDE · 1912</T>
      </g>
    </Painel>
  );
};

/* 2) MÉTRICA: fundação — contador até 1913 e os 35 jovens aparecendo */
export const MetricFundacao: React.FC<{ t: number; a: number; anoT: number; jovensT: number }> = ({ t, a, anoT, jovensT }) => {
  const ano = Math.round(lerp(1890, 1913, easeOut(clamp((t - a - 0.2) / Math.max(0.5, anoT - a)))));
  const n = Math.round(35 * clamp((t - jovensT) / 1.6));
  const fim = t > anoT + 0.1;
  return (
    <Painel w={900} h={620} borda={VERDE_C}>
      <T x={0} y={-220} s={36} c="#A5D6A7">📅 29 DE JUNHO DE</T>
      <g transform={`translate(0,-75) scale(${fim ? pop(t, anoT + 0.1, 0.3) * 1.0 : 1})`}>
        <T x={0} y={40} s={170} c={fim ? MUST : '#fff'}>{ano}</T>
      </g>
      {Array.from({ length: 35 }).map((_, i) => {
        const col = i % 12, row = Math.floor(i / 12);
        const on = i < n;
        return <g key={i} opacity={on ? 1 : 0.12}><Boneco x={-330 + col * 60} y={95 + row * 66} s={0.62} cor={on ? VERDE : '#666'} /></g>;
      })}
      <T x={0} y={268} s={34} o={clamp((t - jovensT) / 0.3)}>{n} JOVENS · filhos e netos de italianos</T>
      <Fonte y={300}>fontes: CBF · Museu do Futebol</Fonte>
    </Painel>
  );
};

/* 3) Origem do nome + cores */
export const StageNome: React.FC<{ t: number; a: number; coresT: number }> = ({ t, a, coresT }) => {
  const k = pop(t, a + 0.1, 0.3), c = pop(t, coresT, 0.3);
  return (
    <Painel w={900} h={600} borda={VERDE_C}>
      <g transform={`translate(0,-150) scale(${k})`}>
        <T x={0} y={0} s={96} c="#A5D6A7">JUVENTUDE</T>
        <T x={0} y={70} s={44}>= TODO MUNDO JOVEM 💪</T>
      </g>
      <g transform={`translate(0,120) scale(${c})`} opacity={clamp(c)}>
        <rect x={-380} y={-70} width={380} height={140} fill={VERDE} />
        <rect x={0} y={-70} width={380} height={140} fill={BRANCO} />
        <rect x={-380} y={-70} width={760} height={140} fill="none" stroke="#fff" strokeWidth={5} rx={6} />
        <T x={-190} y={18} s={52}>ESPERANÇA</T>
        <T x={190} y={18} s={52} c={VERDE}>PAZ</T>
        <T x={0} y={120} s={28} o={0.8} w={700}>(uma das versões) · fonte: Museu do Futebol</T>
      </g>
    </Painel>
  );
};

/* papagaio desenhado por nós (genérico); `peri` 0..1 vira periquito (menor, verde mais claro, cauda longa) */
export const Passaro: React.FC<{ t: number; peri: number; bate?: number }> = ({ t, peri, bate = 1 }) => {
  const s = lerp(1, 0.62, peri);
  const corpo = peri > 0.5 ? '#7CB342' : '#2E7D32';
  const asa = Math.sin(t * 18) * 30 * bate;
  return (
    <g transform={`scale(${s})`}>
      <path d={`M-30,40 L${-70 - peri * 60},${150 + peri * 90} L-10,60 Z`} fill={peri > 0.5 ? '#558B2F' : '#1B5E20'} />
      <ellipse cx={0} cy={0} rx={62} ry={82} fill={corpo} />
      <ellipse cx={8} cy={20} rx={36} ry={50} fill={peri > 0.5 ? '#C5E1A5' : '#FFEB3B'} opacity={peri > 0.5 ? 0.9 : 0.75} />
      <g transform={`rotate(${asa} -30 -10)`}><path d="M-30,-10 Q-120,10 -90,80 Q-50,40 -30,30 Z" fill={peri > 0.5 ? '#689F38' : '#1B5E20'} /></g>
      <circle cx={10} cy={-88} r={50} fill={corpo} />
      {peri < 0.5 && <circle cx={10} cy={-88} r={50} fill="#E53935" opacity={0.25 * (1 - peri * 2)} />}
      <circle cx={28} cy={-100} r={14} fill="#fff" /><circle cx={32} cy={-100} r={7} fill="#111" />
      <path d="M52,-92 Q92,-84 70,-52 Q60,-64 48,-70 Z" fill="#FFB300" stroke="#8D6E00" strokeWidth={3} />
      <path d="M-20,80 L-28,110 M10,80 L6,110" stroke="#795548" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/* 4) "Muito papo e pouco futebol" → "quem tem papo é papagaio" → papagaio vira periquito (virada) */
export const StagePapo: React.FC<{ t: number; a: number; debocheT: number; papagaioT: number; periT: number }> = ({ t, a, debocheT, papagaioT, periT }) => {
  const d = pop(t, debocheT, 0.3);
  const vooK = easeOut(clamp((t - papagaioT) / 0.8));
  const peri = easeOut(clamp((t - periT) / 0.7));
  const gira = t > periT && t < periT + 0.7 ? (t - periT) / 0.7 * 360 : 0;
  return (
    <Painel w={920} h={640}>
      <T x={0} y={-250} s={38} c={MUST}>1920 · FINAL DA CIDADE 🏆</T>
      {/* arquibancada rival (só cores neutras) */}
      {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={-380 + i * 50} cy={-170 + (i % 2) * 14} r={18} fill={['#9E9E9E', '#757575', '#BDBDBD'][i % 3]} />)}
      <g transform={`translate(0,-50) scale(${d})`} opacity={clamp(d) * (t < papagaioT ? 1 : 0.35)}>
        <path d="M-370,-70 L370,-70 Q400,-70 400,-40 L400,40 Q400,70 370,70 L-80,70 L-140,120 L-150,70 L-370,70 Q-400,70 -400,40 L-400,-40 Q-400,-70 -370,-70 Z" fill="#fff" stroke="#111" strokeWidth={6} />
        <T x={0} y={-6} s={46} c="#C62828">"MUITO PAPO,</T>
        <T x={0} y={48} s={46} c="#C62828">POUCO FUTEBOL!"</T>
      </g>
      {t > papagaioT && (
        <g transform={`translate(${lerp(560, -250, vooK)},${lerp(-260, 175, vooK)}) rotate(${gira}) scale(${lerp(1, 0.82, vooK)})`}>
          <Passaro t={t} peri={peri} bate={vooK < 1 ? 1 : 0.25} />
        </g>
      )}
      {t > papagaioT + 0.3 && (
        <g transform={`translate(150,${t < periT ? 120 : 140}) scale(${pop(t, t < periT ? papagaioT + 0.3 : periT + 0.2, 0.3)})`}>
          <rect x={-250} y={-58} width={500} height={110} rx={26} fill={t < periT ? VERDE : '#7CB342'} stroke="#fff" strokeWidth={5} />
          <T x={0} y={-8} s={30} w={800}>{t < periT ? 'quem tem papo é…' : 'anos depois…'}</T>
          <T x={0} y={36} s={44}>{t < periT ? 'PAPAGAIO! 🦜' : 'PERIQUITO!'}</T>
        </g>
      )}
      <Fonte y={300}>fonte: linha do tempo oficial do Juventude</Fonte>
    </Painel>
  );
};

/* 5) O estádio Alfredo Jaconi: quem foi */
export const StageJaconi: React.FC<{ t: number; a: number; jogT: number; treT: number; preT: number }> = ({ t, a, jogT, treT, preT }) => {
  const k = pop(t, a + 0.1, 0.3);
  const item = (txt: string, at: number, x: number) => (
    <g transform={`translate(${x},170) scale(${pop(t, at, 0.28)})`} opacity={clamp((t - at) / 0.15)}>
      <rect x={-130} y={-46} width={260} height={84} rx={22} fill={VERDE} stroke="#fff" strokeWidth={4} />
      <T x={0} y={12} s={32}>{txt}</T>
    </g>
  );
  return (
    <Painel w={920} h={580} borda={VERDE_C}>
      <g transform={`scale(${k})`}>
        {/* portão do estádio desenhado */}
        <path d="M-380,40 L-380,-150 Q0,-260 380,-150 L380,40 Z" fill="#ECEFF1" stroke="#90A4AE" strokeWidth={6} />
        {[-260, -130, 0, 130, 260].map((x) => <rect key={x} x={x - 40} y={-70} width={80} height={110} rx={40} fill="#37474F" />)}
        <rect x={-330} y={-190} width={660} height={80} rx={14} fill={VERDE} />
        <T x={0} y={-136} s={44}>ESTÁDIO ALFREDO JACONI</T>
      </g>
      {item('⚽ JOGADOR', jogT, -290)}
      {item('📋 TREINADOR', treT, 0)}
      {item('👔 PRESIDENTE', preT, 290)}
      <Fonte y={265}>inaugurado em 1975 · fonte: Juventude · Wikipédia</Fonte>
    </Painel>
  );
};

/* 6) MÉTRICA: a final de 1999 — ida 2×1, volta 0×0 → CAMPEÃO (virada) */
export const MetricFinal: React.FC<{ t: number; a: number; zeroT: number; campeaoT: number; idaT?: number }> = ({ t, a, zeroT, campeaoT, idaT }) => {
  const k1 = pop(t, idaT ?? a + 0.2, 0.3), k2 = pop(t, zeroT, 0.3);
  const camp = t > campeaoT;
  const Linha = ({ y, rot, placar, k }: { y: number; rot: string; placar: string; k: number }) => (
    <g transform={`translate(0,${y}) scale(${k})`} opacity={clamp(k)}>
      <rect x={-400} y={-62} width={800} height={124} rx={26} fill="rgba(255,255,255,.08)" stroke="#fff" strokeWidth={3} />
      <T x={-370} y={-14} s={26} a="start" c="#B0BEC5">{rot}</T>
      <T x={-370} y={30} s={40} a="start">JUVENTUDE × BOTAFOGO</T>
      <T x={370} y={26} s={64} c={MUST} a="end">{placar}</T>
    </g>
  );
  return (
    <Painel w={900} h={620} borda={camp ? MUST : VERDE_C}>
      <T x={0} y={-230} s={38} c="#A5D6A7">🏆 FINAL · COPA DO BRASIL 1999</T>
      <Linha y={-110} rot="IDA · ALFREDO JACONI" placar="2 × 1" k={k1} />
      <Linha y={40} rot="VOLTA · MARACANÃ" placar="0 × 0" k={k2} />
      {camp && (
        <g transform={`translate(0,195) scale(${pop(t, campeaoT, 0.3)}) rotate(-3)`}>
          <rect x={-330} y={-58} width={660} height={106} rx={28} fill={VERDE} stroke={MUST} strokeWidth={7} />
          <T x={0} y={16} s={58}>CAMPEÃO! 🏆</T>
        </g>
      )}
      <Fonte y={290}>fonte: RSSSF · CBF</Fonte>
    </Painel>
  );
};

/* 7) MÉTRICA: mapa do RS — só Caxias acesa: único do interior gaúcho na Libertadores */
export const MetricLiberta: React.FC<{ t: number; a: number; unicoT: number }> = ({ t, a, unicoT }) => {
  const k = easeOut(clamp((t - a - 0.1) / 0.6));
  const u = pop(t, unicoT, 0.3);
  const pulso = 1 + 0.15 * Math.sin(t * 7);
  return (
    <Painel w={900} h={640} borda={VERDE_C}>
      <T x={0} y={-250} s={38} c="#A5D6A7">🌎 LIBERTADORES 2000</T>
      <clipPath id="libClip"><rect x={-446} y={-296} width={892} height={592} rx={36} /></clipPath>
      <g clipPath="url(#libClip)">
      <g transform={`translate(-300,-205) scale(${0.82 * (0.9 + 0.1 * k)})`} opacity={k}>
        <path d={RS} fill="#33402E" stroke="#6B7F5E" strokeWidth={8} strokeLinejoin="round" />
        {/* outras cidades do interior, apagadas */}
        {[[130, 420], [220, 300], [330, 560], [280, 200], [180, 520], [410, 470], [520, 230]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="#78909C" />)}
        <circle cx={480} cy={300} r={40 * pulso} fill={VERDE_C} opacity={0.35} />
        <circle cx={480} cy={300} r={18} fill={MUST} stroke="#fff" strokeWidth={5} />
        <text x={480} y={260} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={34} fill="#fff">CAXIAS</text>
      </g>
      </g>
      <g transform={`translate(0,215) scale(${u})`} opacity={clamp(u)}>
        <rect x={-400} y={-56} width={800} height={104} rx={26} fill={VERDE} stroke={MUST} strokeWidth={6} />
        <T x={0} y={-6} s={30}>O ÚNICO DO INTERIOR GAÚCHO</T>
        <T x={0} y={34} s={34} c={MUST}>QUE JOGOU A LIBERTADORES</T>
      </g>
      <Fonte y={300}>mapa ilustrativo · fonte: CBF</Fonte>
    </Painel>
  );
};

/* ===================== #014 LONGO (YouTube) ===================== */

/* cartão de título / capítulo, verde e branco */
export const StageTitulo: React.FC<{ t: number; at: number; kicker: string; title: string; sub?: string }> = ({ t, at, kicker, title, sub }) => {
  const k = pop(t, at, 0.3);
  const lines = title.split('\n');
  const fs = Math.min(104, 1500 / Math.max(...lines.map((l) => l.length)));
  return (
    <g transform={`scale(${k})`}>
      <rect x={-460} y={-300} width={920} height={600} rx={40} fill={VERDE} stroke="#fff" strokeWidth={10} />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-460 + i * 160} y={-300} width={80} height={600} fill="#fff" opacity={0.06} />)}
      <rect x={-300} y={-230} width={600} height={64} rx={32} fill={MUST} />
      <T x={0} y={-186} s={32} c="#1E1B18">{kicker}</T>
      {lines.map((l, i) => <T key={i} x={0} y={-30 + i * (fs * 1.05) - ((lines.length - 1) * fs * 1.05) / 2 + 40} s={fs}>{l}</T>)}
      {sub && <T x={0} y={230} s={34} c="#E8F5E9" w={800}>{sub}</T>}
    </g>
  );
};

/* araucária simples (desenho nosso) */
const Pinheiro: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-7} y={-150} width={14} height={150} fill="#5D4037" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-80 + i * 8},${-150 + i * 28} Q0,${-200 + i * 28} ${80 - i * 8},${-150 + i * 28} Q0,${-168 + i * 28} ${-80 + i * 8},${-150 + i * 28} Z`} fill={i % 2 ? '#2E5D34' : '#3B7142'} />)}
  </g>
);

/* 8) Quinta dos Pinheiros: campo de terra com araucárias, desde 1919; contador de décadas */
export const StageQuinta: React.FC<{ t: number; a: number; anoT: number; decT: number }> = ({ t, a, anoT, decT }) => {
  const k = pop(t, a + 0.1, 0.3);
  const ano = pop(t, anoT, 0.3);
  const d = clamp((t - decT) / 1.2);
  return (
    <Painel w={920} h={620} borda={VERDE_C}>
      <g transform={`scale(${k})`}>
        <rect x={-420} y={-200} width={840} height={280} rx={20} fill="#7FB0D6" />
        <rect x={-420} y={-20} width={840} height={100} fill="#6B8E3D" />
        <rect x={-300} y={0} width={600} height={70} fill="#8BA65A" stroke="#fff" strokeWidth={3} />
        <line x1={0} y1={0} x2={0} y2={70} stroke="#fff" strokeWidth={3} />
        {[-380, -330, -250, 250, 330, 390].map((x, i) => <Pinheiro key={i} x={x} y={-10 + (i % 2) * 8} s={0.75 + (i % 3) * 0.12} />)}
        <path d="M-300,20 L-300,-20 L-250,-20 L-250,20 M300,20 L300,-20 L250,-20 L250,20" stroke="#fff" strokeWidth={6} fill="none" />
      </g>
      <g transform={`translate(0,-245) scale(${k})`}><T x={0} y={0} s={46} c="#A5D6A7">🌲 QUINTA DOS PINHEIROS</T></g>
      <g transform={`translate(0,170) scale(${ano})`} opacity={clamp(ano)}>
        <rect x={-260} y={-50} width={520} height={92} rx={24} fill={VERDE} stroke="#fff" strokeWidth={4} />
        <T x={0} y={14} s={42}>DESDE 1919</T>
      </g>
      {t > decT && (
        <g>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${-120 + i * 120},258) scale(${pop(t, decT + i * 0.35, 0.25)})`}>
              <rect x={-52} y={-30} width={104} height={52} rx={12} fill={MUST} />
              <T x={0} y={8} s={26} c="#1E1B18">{`DÉC. ${i + 1}`}</T>
            </g>
          ))}
          <T x={250} y={268} s={30} a="start" o={d}>+</T>
        </g>
      )}
    </Painel>
  );
};

/* 9) Ca-Ju: Juventude (verde e branco) × Caxias (grená e branco) */
export const GRENA = '#7B1E2B';
export const StageCaJu: React.FC<{ t: number; a: number; caxT: number; flaT: number }> = ({ t, a, caxT, flaT }) => {
  const k = pop(t, a + 0.1, 0.3), c = pop(t, caxT, 0.3), f = pop(t, flaT, 0.3);
  const Lado = ({ x, cor, nome, ano, kk }: { x: number; cor: string; nome: string; ano: string; kk: number }) => (
    <g transform={`translate(${x},20) scale(${kk})`} opacity={clamp(kk)}>
      <rect x={-200} y={-150} width={400} height={300} rx={30} fill={cor} stroke="#fff" strokeWidth={6} />
      <rect x={-200} y={40} width={400} height={30} fill="#fff" opacity={0.9} />
      <T x={0} y={-40} s={52}>{nome}</T>
      <T x={0} y={130} s={44} c={MUST}>{ano}</T>
    </g>
  );
  return (
    <Painel w={920} h={620}>
      <g transform={`translate(0,-230) scale(${k})`}><T x={0} y={0} s={70} c={MUST}>⚔️ CA-JU</T></g>
      <Lado x={-215} cor={VERDE} nome="JUVENTUDE" ano="1913" kk={k} />
      <Lado x={215} cor={GRENA} nome="CAXIAS" ano="1935" kk={c} />
      <T x={0} y={40} s={60} o={clamp(c)}>×</T>
      {t > flaT && (
        <g transform={`translate(215,232) scale(${f}) rotate(-3)`}>
          <rect x={-230} y={-40} width={460} height={74} rx={20} fill="#fff" />
          <T x={0} y={10} s={26} c={GRENA}>NASCEU COMO G.E. FLAMENGO</T>
        </g>
      )}
      <Fonte y={292}>fonte: Wikipédia (Ca-Ju)</Fonte>
    </Painel>
  );
};

/* 10) A fusão dos anos 70 e a separação no fim de 1973 (virada: os dois viram um e se separam) */
export const StageFusao: React.FC<{ t: number; a: number; juntaT: number; separaT: number; casalT: number }> = ({ t, a, juntaT, separaT, casalT }) => {
  const k = pop(t, a + 0.1, 0.3);
  const j = easeOut(clamp((t - juntaT) / 0.8)) * (1 - easeOut(clamp((t - separaT) / 0.8)));
  const dx = lerp(230, 70, j);
  const coracao = t > casalT;
  return (
    <Painel w={920} h={620}>
      <T x={0} y={-235} s={40} c={MUST}>{t < separaT ? '🤝 ANOS 1970: UM TIME SÓ' : '💔 FIM DE 1973: CADA UM PRO SEU LADO'}</T>
      <g transform={`scale(${k})`}>
        <circle cx={-dx} cy={10} r={150} fill={VERDE} stroke="#fff" strokeWidth={6} opacity={0.92} />
        <circle cx={dx} cy={10} r={150} fill={GRENA} stroke="#fff" strokeWidth={6} opacity={0.92} />
        <T x={-dx - 20 * (1 - j)} y={22} s={34}>{j > 0.6 ? '' : 'JUVENTUDE'}</T>
        <T x={dx + 20 * (1 - j)} y={22} s={34}>{j > 0.6 ? '' : 'CAXIAS'}</T>
        {j > 0.6 && <T x={0} y={24} s={52} o={clamp((j - 0.6) / 0.3)}>JUNTOS!</T>}
      </g>
      {coracao && <g transform={`translate(0,-40) scale(${pop(t, casalT, 0.3) * 1.3})`}><T x={0} y={40} s={110}>💔</T></g>}
      <Fonte y={292}>fonte: Wikipédia (Ca-Ju)</Fonte>
    </Painel>
  );
};

/* 11) 1993: patrocínio italiano (sem marca) → profissionalização */
export const StagePatrocinio: React.FC<{ t: number; a: number; italiaT: number; proT: number }> = ({ t, a, italiaT, proT }) => {
  const k = pop(t, a + 0.1, 0.3), i = pop(t, italiaT, 0.3), p = pop(t, proT, 0.3);
  return (
    <Painel w={920} h={600} borda={VERDE_C}>
      <g transform={`translate(0,-190) scale(${k})`}><T x={0} y={0} s={120} c={MUST}>1993</T></g>
      <g transform={`translate(0,-10) scale(${i})`} opacity={clamp(i)}>
        <rect x={-150} y={-60} width={100} height={120} fill="#2E7D32" /><rect x={-50} y={-60} width={100} height={120} fill="#fff" /><rect x={50} y={-60} width={100} height={120} fill="#C62828" />
        <T x={0} y={110} s={40}>🥛 EMPRESA ITALIANA DE LATICÍNIOS</T>
      </g>
      <g transform={`translate(0,215) scale(${p})`} opacity={clamp(p)}>
        <rect x={-300} y={-46} width={600} height={88} rx={22} fill={VERDE} stroke="#fff" strokeWidth={4} />
        <T x={0} y={12} s={38}>➡️ PROFISSIONALIZAÇÃO</T>
      </g>
      <Fonte y={285}>fonte: linha do tempo oficial do Juventude</Fonte>
    </Painel>
  );
};

/* 12) Placar genérico com as cores (sem escudo) */
export const Placar: React.FC<{ t: number; at: number; casa: string; fora: string; gc: number; gf: number; corC: string; corF: string; rotulo: string; fonte: string; selo?: string; seloT?: number }> = ({ t, at, casa, fora, gc, gf, corC, corF, rotulo, fonte, selo, seloT = 1e9 }) => {
  const k = pop(t, at, 0.3);
  const n = (v: number, d: number) => Math.round(v * clamp((t - at - d) / 0.6));
  return (
    <Painel w={920} h={600}>
      <T x={0} y={-225} s={34} c={MUST}>{rotulo}</T>
      <g transform={`scale(${k})`}>
        {[[-230, casa, corC], [230, fora, corF]].map(([x, nome, cor], i) => (
          <g key={i} transform={`translate(${x},-40)`}>
            <rect x={-200} y={-110} width={400} height={80} rx={20} fill={cor as string} stroke="#fff" strokeWidth={4} />
            <T x={0} y={-56} s={nome.toString().length > 10 ? 34 : 40}>{nome}</T>
            <T x={0} y={120} s={170}>{i === 0 ? n(gc, 0.2) : n(gf, 0.5)}</T>
          </g>
        ))}
        <T x={0} y={60} s={80} o={0.7}>×</T>
      </g>
      {t > seloT && selo && (
        <g transform={`translate(0,200) scale(${pop(t, seloT, 0.3)}) rotate(-3)`}>
          <rect x={-310} y={-46} width={620} height={88} rx={24} fill={VERDE} stroke={MUST} strokeWidth={6} />
          <T x={0} y={14} s={40}>{selo}</T>
        </g>
      )}
      <Fonte y={285}>{fonte}</Fonte>
    </Painel>
  );
};

/* 13) Linha do tempo final: os marcos acendem um a um */
export const MetricResumo: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const M: [string, string][] = [['1913', 'FUNDAÇÃO'], ['1920', 'PAPO 🦜'], ['1975', 'JACONI'], ['1994', 'SÉRIE B'], ['1998', 'GAÚCHO'], ['1999', 'COPA DO BR'], ['2000', 'LIBERTA']];
  const prog = clamp((t - a - 0.3) / 3.2) * M.length;
  return (
    <Painel w={920} h={560} borda={VERDE_C}>
      <T x={0} y={-205} s={40} c="#A5D6A7">💚 DE UMA BRIGA DE SOLTEIROS…</T>
      <line x1={-390} y1={10} x2={lerp(-390, 390, clamp(prog / (M.length - 1)))} y2={10} stroke={MUST} strokeWidth={10} strokeLinecap="round" />
      {M.map(([ano, txt], i) => {
        const x = -390 + i * 130, on = prog >= i;
        return (
          <g key={i} transform={`translate(${x},10)`} opacity={on ? 1 : 0.25}>
            <circle r={on ? 22 * pop(t, a + 0.3 + (i * 3.2) / M.length, 0.25) : 14} fill={on ? VERDE_C : '#666'} stroke="#fff" strokeWidth={4} />
            <T x={0} y={i % 2 ? 80 : -50} s={34} c={on ? MUST : '#999'}>{ano}</T>
            <T x={0} y={i % 2 ? 116 : -88} s={19} w={800}>{txt}</T>
          </g>
        );
      })}
      <T x={0} y={225} s={40} o={clamp((t - a - 3.6) / 0.4)}>…A UM CLUBE CENTENÁRIO 🏆</T>
    </Painel>
  );
};
