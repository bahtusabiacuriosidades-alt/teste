import React from 'react';
import { MUST, clamp, pop, easeOut, kf } from '../lib';
import { TrafficLight, Car, Xis, Plate } from './Backgrounds';

/* #014 — "Pede um cacetinho em São Paulo pra ver" (versão nova do #001).
   Cenário próprio: esquina de Porto Alegre de manhã cedo, padaria com toldo e vitrine de cacetinhos,
   banquinho na calçada com o saco de pão, sinaleira na esquina. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Pao: React.FC<{ x: number; y: number; s?: number; r?: number }> = ({ x, y, s = 1, r = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={46} ry={26} fill="#C98A3A" />
    <ellipse cx={-4} cy={-6} rx={38} ry={16} fill="#E0A955" />
    <path d="M-22,-10 q10,-8 18,2 M2,-12 q10,-8 18,2" stroke="#9C6424" strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

/** saco de papel com cacetinhos (base em y=0) */
export const SacoPao: React.FC<{ t: number; cheio?: boolean }> = ({ t, cheio = true }) => (
  <g>
    {cheio && <><Pao x={-18} y={-150} s={0.8} r={-62} /><Pao x={20} y={-160} s={0.8} r={-80} /></>}
    <path d="M-62,0 L-54,-140 L54,-140 L62,0 Z" fill="#D8B98A" stroke="#B4935F" strokeWidth={4} />
    <path d="M-54,-140 l10,16 l10,-16 l10,16 l10,-16 l10,16 l10,-16 l10,16 l10,-16 l10,16 l10,-16" stroke="#B4935F" strokeWidth={3} fill="none" />
    <text x={0} y={-60} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={22} fill="#7A5A2E">PADARIA</text>
    {cheio && [0, 1, 2].map((i) => {
      const k = ((t * 0.5 + i / 3) % 1);
      return <path key={i} d={`M${-12 + i * 12},${-180 - k * 90} q12,-18 0,-36`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.45 * (1 - k)} strokeLinecap="round" />;
    })}
  </g>
);

export const PadariaWorld: React.FC<{ t: number; luz?: 'red' | 'green'; porta?: number; saco?: boolean }> = ({ t, luz = 'green', porta = 0, saco = true }) => {
  const L = -600, R = 1680, W = R - L;
  const calc = 1500;
  const casas: [number, number, number, string][] = [
    [-600, 260, 4, '#E9C46A'], [-330, 230, 5, '#A8DADC'], [1010, 240, 5, '#E76F51'], [1260, 230, 4, '#8AB17D'], [1500, 220, 5, '#F4A261'],
  ];
  return (
    <g>
      <defs>
        <linearGradient id="pdSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6FB6E6" />
          <stop offset="0.55" stopColor="#BFE0F2" />
          <stop offset="1" stopColor="#FCE2B6" />
        </linearGradient>
        <radialGradient id="pdSun">
          <stop offset="0" stopColor="#FFF8DC" stopOpacity="1" />
          <stop offset="0.3" stopColor="#FFE7A3" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFE7A3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pdWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6E7C8" />
          <stop offset="1" stopColor="#E8D2A8" />
        </linearGradient>
        <linearGradient id="pdGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3D6" />
          <stop offset="1" stopColor="#F1C987" />
        </linearGradient>
      </defs>
      {/* céu da manhã, sol baixo à esquerda */}
      <rect x={L} y={-600} width={W} height={calc + 600} fill="url(#pdSky)" />
      <circle cx={-120} cy={560} r={360} fill="url(#pdSun)" />
      <circle cx={-120} cy={560} r={70} fill="#FFF6D2" />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${((L + i * 620 + t * 14) % (W + 400)) + L * 0},${180 + i * 90})`} opacity={0.85}>
          <ellipse cx={0} cy={0} rx={150} ry={46} fill="#fff" />
          <ellipse cx={70} cy={-24} rx={90} ry={40} fill="#fff" />
        </g>
      ))}
      {/* casarios dos lados */}
      {casas.map(([x, w, fl, c], i) => {
        const fh = 140, top = calc - fl * fh - 40;
        return (
          <g key={i}>
            <rect x={x} y={top} width={w} height={calc - top} fill={c} />
            <rect x={x - 6} y={top - 16} width={w + 12} height={22} fill="rgba(0,0,0,.18)" />
            {Array.from({ length: fl - 1 }).map((_, r) => [0, 1].map((cc) => (
              <g key={`${r}${cc}`}>
                <rect x={x + 30 + cc * (w / 2 - 10)} y={top + 50 + r * fh} width={w / 2 - 50} height={86} rx={18} fill="#F8F4EC" stroke="rgba(0,0,0,.2)" strokeWidth={4} />
                <rect x={x + 22 + cc * (w / 2 - 10)} y={top + 136 + r * fh} width={w / 2 - 34} height={10} fill="rgba(0,0,0,.18)" />
              </g>
            )))}
            <rect x={x + 30} y={calc - 140} width={w - 60} height={140} fill="#5A3A24" opacity={0.8} />
          </g>
        );
      })}
      {/* a padaria */}
      <rect x={-80} y={760} width={1090} height={calc - 760} fill="url(#pdWall)" />
      <rect x={-100} y={740} width={1130} height={30} fill="#B98B57" />
      <rect x={60} y={800} width={800} height={130} rx={14} fill="#2F6B3A" stroke="#1F4A27" strokeWidth={6} />
      <text x={460} y={895} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={84} fill={MUST} letterSpacing={6}>PADARIA</text>
      {Array.from({ length: 12 }).map((_, i) => (
        <path key={i} d={`M${-80 + i * 92},960 h92 v84 q-46,38 -92,0 Z`} fill={i % 2 ? '#fff' : '#B23A2E'} />
      ))}
      <rect x={-80} y={950} width={1100} height={16} fill="#8E2A21" />
      {/* vitrine com cacetinhos */}
      <rect x={40} y={1100} width={520} height={340} rx={10} fill="url(#pdGlass)" stroke="#6B3E1E" strokeWidth={14} />
      {[1200, 1300, 1400].map((y) => <rect key={y} x={56} y={y} width={488} height={12} fill="#8A5A2E" />)}
      {[0, 1, 2, 3, 4].map((i) => <Pao key={'a' + i} x={110 + i * 92} y={1180} s={0.8} r={(i % 2) * 8 - 4} />)}
      {[0, 1, 2, 3].map((i) => <Pao key={'b' + i} x={150 + i * 100} y={1280} s={0.8} r={(i % 2) * -8 + 4} />)}
      {[0, 1, 2, 3, 4].map((i) => <circle key={'c' + i} cx={110 + i * 92} cy={1378} r={20} fill={i % 2 ? '#5B3216' : '#E8C27A'} />)}
      <path d="M70,1120 l90,0 l-60,120 Z" fill="#fff" opacity={0.25} />
      {/* porta (o Lauro sai por ela) */}
      <rect x={640} y={1080} width={250} height={420} fill="#3B2414" />
      <g transform={`translate(640,0) scale(${1 - 0.75 * clamp(porta)},1)`}>
        <rect x={0} y={1080} width={250} height={420} fill="#6B3E1E" stroke="#4A2A14" strokeWidth={8} />
        <rect x={30} y={1110} width={190} height={200} fill="#F1C987" opacity={0.75} />
        <circle cx={220} cy={1320} r={12} fill={MUST} />
      </g>
      <rect x={620} y={1060} width={290} height={24} fill="#4A2A14" />
      {/* calçada */}
      <rect x={L} y={calc} width={W} height={2400 - calc} fill="#D4CABA" />
      <rect x={L} y={calc} width={W} height={14} fill="#B5AA97" />
      {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={L + i * 140} y1={calc + 14} x2={L + i * 140 - 120} y2={2000} stroke="rgba(0,0,0,.08)" strokeWidth={4} />)}
      {[1640, 1780, 1930].map((y) => <line key={y} x1={L} y1={y} x2={R} y2={y} stroke="rgba(0,0,0,.07)" strokeWidth={4} />)}
      {/* sinaleira da esquina */}
      <g transform="translate(1000,1600) scale(0.78)"><TrafficLight light={luz} /></g>
      {/* banquinho com o saco de pão */}
      <g transform="translate(560,1720)">
        <ellipse cx={0} cy={10} rx={190} ry={18} fill="rgba(0,0,0,.18)" />
        <rect x={-170} y={-96} width={340} height={26} rx={8} fill="#8A5A2E" />
        <rect x={-150} y={-70} width={20} height={80} fill="#5A3A24" />
        <rect x={130} y={-70} width={20} height={80} fill="#5A3A24" />
        <g transform="translate(70,-96) scale(0.75)"><SacoPao t={t} cheio={saco} /></g>
      </g>
      {/* luz quente da manhã por cima */}
      <rect x={L} y={-600} width={W} height={3000} fill="rgba(255,190,110,.07)" />
      {Array.from({ length: 10 }).map((_, i) => (
        <circle key={i} cx={L + rnd(i) * W} cy={600 + rnd(i + 30) * 700 - (t * 8 * (1 + rnd(i))) % 300} r={2 + rnd(i + 5) * 3} fill="#fff" opacity={0.35} />
      ))}
    </g>
  );
};

/* ---------- quadros ---------- */
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; o?: number; sc?: number }> = ({ x, y, s, c = '#fff', a = 'middle', children, o = 1, sc = 1 }) => (
  <text x={x} y={y} fontSize={s} fill={c} textAnchor={a} fontFamily={FONT} fontWeight={900} opacity={o} transform={sc !== 1 ? `translate(${x},${y}) scale(${sc}) translate(${-x},${-y})` : undefined}>{children}</text>
);
const Painel: React.FC<{ w: number; h: number; children: React.ReactNode; borda?: string }> = ({ w, h, children, borda = MUST }) => (
  <g>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={40} fill="rgba(20,16,12,.93)" stroke={borda} strokeWidth={8} />
    {children}
  </g>
);

/** livrinho "DICIONÁRIO GAÚCHO" que abre */
export const CardLivro: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const o = easeOut((t - a - 0.2) / 0.6);
  return (
    <g>
      <ellipse cx={0} cy={300} rx={420} ry={40} fill="rgba(0,0,0,.25)" />
      <g transform={`scale(${0.9 + 0.1 * clamp((t - a) / 0.3)})`}>
        <rect x={-380} y={-260} width={760} height={540} rx={24} fill="#7A2E22" />
        <rect x={-360} y={-240} width={720} height={500} fill="#FFF8E8" />
        <line x1={0} y1={-240} x2={0} y2={260} stroke="#D9C9A8" strokeWidth={6} />
        {[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-320} y={-80 + i * 60} width={260 - (i % 2) * 60} height={14} rx={7} fill="#E5D6B6" opacity={o} />)}
        {[0, 1, 2, 3, 4].map((i) => <rect key={'d' + i} x={40} y={-80 + i * 60} width={270 - (i % 3) * 50} height={14} rx={7} fill="#E5D6B6" opacity={o} />)}
        <T x={-180} y={-150} s={44} c="#7A2E22" o={o}>BAH → ?</T>
        <T x={180} y={-150} s={44} c="#7A2E22" o={o}>TRI → ?</T>
        {/* capa que abre */}
        <g transform={`translate(-380,0) scale(${Math.cos(Math.PI * o)},1) translate(380,0)`} opacity={o < 0.5 ? 1 : 0}>
          <rect x={-380} y={-260} width={760} height={540} rx={24} fill="#8E3A2A" stroke={MUST} strokeWidth={10} />
          <T x={0} y={-40} s={70} c={MUST}>📖 DICIONÁRIO</T>
          <T x={0} y={60} s={92} c="#fff">GAÚCHO</T>
        </g>
      </g>
    </g>
  );
};

/** card de tradução que vira: palavra gaúcha → tradução (+ linhas extras que surgem) */
export const CardTraduz: React.FC<{ t: number; a: number; flipT: number; de: string; para: string; emoji: string; extras?: { at: number; text: string }[]; corPara?: string }> = ({ t, a, flipT, de, para, emoji, extras = [], corPara = '#2E7D32' }) => {
  const f = clamp((t - flipT) / 0.4);
  const sy = Math.abs(Math.cos(Math.PI * f));
  const frente = f < 0.5;
  const h = 360 + extras.length * 80;
  return (
    <g transform={`scale(${pop(t, a, 0.3)})`}>
      <g transform={`scale(1,${Math.max(0.02, sy)})`}>
        {frente ? (
          <Painel w={860} h={360}>
            <T x={0} y={-60} s={50} c="#fff" o={0.8}>🗣️ AQUI NO RS:</T>
            <T x={0} y={70} s={de.length > 9 ? 112 : 130} c={MUST}>{de}</T>
          </Painel>
        ) : (
          <g transform={`translate(0,${(h - 360) / 2})`}>
            <Painel w={880} h={h} borda={corPara}>
              <T x={0} y={-h / 2 + 90} s={46} c={MUST}>{de} =</T>
              <T x={0} y={-h / 2 + 200} s={para.length > 12 ? 84 : 100} c="#fff">{para} {emoji}</T>
              {extras.map((e, i) => t >= e.at && (
                <T key={i} x={0} y={-h / 2 + 290 + i * 80} s={54} c="#CFE8D2" sc={pop(t, e.at)}>{e.text}</T>
              ))}
            </Painel>
          </g>
        )}
      </g>
    </g>
  );
};

/* Brasil bem simplificado (lon/lat → px), só para localizar os nomes */
const BR: [number, number][] = [
  [-60, 5.2], [-51.6, 4.2], [-50, 1.8], [-48.5, -1.2], [-44.3, -2.5], [-41, -2.9], [-38.5, -3.7], [-35.2, -5.4], [-34.8, -7.1], [-35.2, -9.5],
  [-37.5, -12], [-39, -14.5], [-39.2, -17.8], [-40.3, -20.3], [-41.9, -22.5], [-44, -23], [-46.3, -24], [-48.5, -26.2], [-48.7, -28.5], [-50, -30.2],
  [-52.5, -33.7], [-53.5, -33.2], [-57.6, -30.2], [-55.8, -28], [-53.8, -27.1], [-54.6, -25.6], [-55.8, -22.3], [-57.8, -20], [-58.2, -16.3], [-60.2, -15.1],
  [-65.3, -10.9], [-70.5, -11], [-73.7, -7.4], [-72.9, -5.2], [-69.9, -4.2], [-69.4, 1.1], [-66.9, 1.2], [-64.2, 2.0], [-63.3, 3.9],
];
const K = 18;
const px = (lon: number, lat: number): [number, number] => [(lon + 54.3) * K, (-14.2 - lat) * K];
export type PinPao = { at: number; lon: number; lat: number; nome: string; uf: string; cor?: string; lado?: 1 | -1; dy?: number };

/** mapa: como chama o pão francês pelo Brasil */
export const MapaPao: React.FC<{ t: number; a: number; pins: PinPao[]; fonte: string }> = ({ t, a, pins, fonte }) => {
  const d = BR.map(([lo, la], i) => { const [x, y] = px(lo, la); return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`; }).join(' ') + ' Z';
  const drawn = clamp((t - a) / 0.8);
  return (
    <g>
      <Painel w={940} h={1000}>
        <T x={0} y={-410} s={52} c={MUST}>🥖 O PÃO FRANCÊS</T>
        <T x={0} y={-350} s={40} c="#fff" o={0.9}>TEM UM NOME EM CADA CANTO</T>
        <g transform="translate(0,40)">
          <path d={d} fill="#2F6B3A" stroke="#CFE8D2" strokeWidth={5} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - drawn} fillOpacity={0.2 + 0.6 * drawn} />
          {pins.map((p, i) => {
            if (t < p.at) return null;
            const [x, y] = px(p.lon, p.lat);
            const s = pop(t, p.at, 0.25);
            const lado = p.lado ?? (x > 0 ? 1 : -1);
            const cor = p.cor ?? MUST;
            return (
              <g key={i} transform={`translate(${x},${y})`}>
                <line x1={0} y1={0} x2={lado * 30} y2={p.dy ?? 0} stroke={cor} strokeWidth={4} opacity={s} />
                <circle r={16 * s} fill={cor} stroke="#fff" strokeWidth={4} />
                <g transform={`translate(${lado * 30},${p.dy ?? 0}) scale(${s})`}>
                  <rect x={lado > 0 ? 0 : -330} y={-46} width={330} height={92} rx={20} fill="rgba(20,16,12,.92)" stroke={cor} strokeWidth={5} />
                  <T x={lado > 0 ? 165 : -165} y={-4} s={34} c={cor}>{p.nome}</T>
                  <T x={lado > 0 ? 165 : -165} y={32} s={26} c="#fff" o={0.85}>{p.uf}</T>
                </g>
              </g>
            );
          })}
        </g>
        <T x={0} y={470} s={22} c="#fff" o={0.6}>{fonte}</T>
      </Painel>
    </g>
  );
};

/** o xis que cresce até passar do prato (virada) */
export const XisCresce: React.FC<{ t: number; a: number; growT: number; labels: { at: number; text: string }[] }> = ({ t, a, growT, labels }) => {
  const g = easeOut((t - growT) / 0.9);
  const xs = 0.32 + 0.95 * g;
  return (
    <g>
      <Painel w={960} h={900}>
        <T x={0} y={-350} s={60} c={MUST}>XIS = SANDUÍCHE 🍔</T>
        <T x={0} y={-290} s={40} c="#fff" o={0.3 + 0.7 * g}>(DO TAMANHO DE UM PRATO!)</T>
        <g transform="translate(0,120)">
          <g transform="scale(0.85)"><Plate /></g>
          <g transform={`translate(0,${-118 * xs * 0.85}) scale(${xs * 0.85})`}><Xis plate={false} /></g>
        </g>
        {labels.map((l, i) => t >= l.at && (
          <g key={i} transform={`translate(${-300 + i * 300},360) scale(${pop(t, l.at)})`}>
            <rect x={-130} y={-40} width={260} height={70} rx={35} fill={MUST} />
            <T x={0} y={10} s={38} c="#1E1B18">{l.text}</T>
          </g>
        ))}
      </Painel>
    </g>
  );
};

/** pechada: dois carrinhos dão uma batidinha leve na sinaleira (ninguém se machuca) */
export const CardPechada: React.FC<{ t: number; a: number; hitT: number }> = ({ t, a, hitT }) => {
  const hit = t >= hitT;
  const bx = hit ? 150 + Math.max(0, 1 - (t - hitT) / 0.2) * 6 : kf(t, [[a, -420], [hitT, 150]]);
  const sh = hit && t < hitT + 0.35 ? Math.sin(t * 90) * 5 : 0;
  return (
    <g>
      <Painel w={960} h={820}>
        <T x={0} y={-300} s={64} c={MUST}>PECHADA =</T>
        <T x={0} y={-215} s={64} c="#fff">BATIDA DE CARRO 🚗💥</T>
        <rect x={-440} y={180} width={880} height={170} fill="#55595E" />
        {[-360, -120, 120, 360].map((x) => <rect key={x} x={x - 60} y={258} width={120} height={12} fill="#E9E5DA" />)}
        <g transform="translate(380,190) scale(0.42)"><TrafficLight light="red" /></g>
        <g transform={`translate(${-60 + sh},180) scale(0.62)`}><Car color="#B23A2E" dent={hit} /></g>
        <g transform={`translate(${bx - 380},180) scale(0.62)`}><Car color="#2F8F9D" /></g>
        {hit && t < hitT + 1.2 && (
          <g transform={`translate(-170,120) scale(${pop(t, hitT, 0.2)})`}>
            <path d="M0,-70 L18,-24 L66,-36 L32,0 L66,36 L18,24 L0,70 L-18,24 L-66,36 L-32,0 L-66,-36 L-18,-24 Z" fill="#FFD23F" stroke="#E65100" strokeWidth={6} />
            <T x={0} y={14} s={34} c="#B23A2E">TÓIN</T>
          </g>
        )}
        <T x={0} y={395} s={28} c="#fff" o={0.75}>(BATIDINHA LEVE · NINGUÉM SE MACHUCOU)</T>
      </Painel>
    </g>
  );
};
