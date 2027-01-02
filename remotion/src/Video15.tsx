import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { NoiteCauso, StageLivro } from './scenes/Causo';
import { StageRaio, StagePedra, StageCorpo, StageVeios, StageAlma, StageEstouro, StageBravos, StageBolaFogo } from './scenes/MaeDoOuro';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms15 from './data/v15/rms.json';
import words15 from './data/v15/words.json';
import falas15 from './data/v15/falas.json';

/* #015 (curto, vertical) — Domingo de Causo: A Mãe do Ouro (Simões Lopes Neto, Lendas do Sul). Os 4 personagens.
   Mesmo molde do #012; cenário novo: serra de pedra em noite de temporal, raios no cerro, o Cusco pulando a cada trovão. */
export const DURATION_15 = 91.5;
const rms = makeVoice(rms15 as number[]);
const FALAS = falas15 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words15 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F7, F8, F9, F10, F11, F12, F13, F14, F15, F17, F18, F19, F20] = [1, 2, 3, 4, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20].map(Fa);
// CTA de seguir: logo depois do gancho e no final (pedido do usuário, 11/12/2026)
export const POPUPS_15 = [F2.s + 0.5, F20.s + 0.5];
/* selo só no final: o Cusco aprova a história, com medo */
const SELO = F19.e + 0.35;
const M = {
  raios: W('raios', 0), mesmos: W('mesmos', 0), lenda: W('lenda', F3.s), simoes: W('Simões', F3.s), castigo: W('castigo', F4.s), pedra: W('pedra', W('virou', F4.s)),
  rocha: W('rocha', F7.s), terra: W('terra', F7.s), mato: W('mato', F7.s), olhos: W('olhos', F7.s), ouro: W('ouro', F9.s),
  alma: W('alma', F11.s), perdao: W('Perdão', F11.s), troveja: W('troveja', F12.s), socorro: W('socorro', F12.s), chamando: W('chamando', F12.s),
  estoura: W('estoura', F13.s), mudando: W('mudando', F13.s), brabos: W('brabos', F15.s), temporal: W('temporal', F15.s), teima: W('teima', F15.s),
  cruz: W('cruz', F18.s), cusco: W('Cusco', F19.s), proximo: W('Próximo', F20.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);
/* raios: o clarão no céu do cenário, o trovão e o Cusco pulando de susto */
const RAIOS = [M.raios - 0.1, M.troveja - 0.05, M.socorro, M.temporal - 0.1];
const flash = (t: number) => Math.max(0, ...RAIOS.map((r) => {
  const k = t - r;
  return k < 0 || k > 0.6 ? 0 : k < 0.08 ? 1 : k < 0.16 ? 0.25 : k < 0.24 ? 0.9 : 0.9 * (1 - (k - 0.24) / 0.36);
}));

const GROUND = 1868;
const FOGO_X = 470;
const LX = 220, PX = 700, GX = 950, CX = 830;
const LS = 0.38, PS = 0.38, GS = 0.4;

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.raios - 0.5, b: F1.e + 0.2, draw: (t) => <StageRaio t={t} a={M.raios - 0.5} raios={[M.raios - 0.1, F1.e - 1.2]} texto="⚡ SEMPRE NOS MESMOS CERROS" textoT={M.mesmos} /> },
  { a: M.simoes - 0.3, b: F3.e + 0.1, draw: (t) => <StageLivro t={t} a={M.simoes - 0.3} /> },
  { a: F4.s + 0.2, b: F4.e + 0.2, draw: (t) => <StagePedra t={t} a={F4.s + 0.2} castigoT={M.castigo} pedraT={M.pedra - 0.2} /> },
  { a: F7.s + 0.1, b: F7.e - 0.05, draw: (t) => <StageCorpo t={t} a={F7.s + 0.1} rochaT={M.rocha} terraT={M.terra} matoT={M.mato} olhosT={M.olhos - 0.5} /> },
  { a: F9.s + 0.1, b: F9.e + 0.2, draw: (t) => <StageVeios t={t} a={F9.s + 0.1} ouroT={M.ouro} /> },
  { a: F11.s + 0.1, b: F11.e + 0.2, draw: (t) => <StageAlma t={t} a={F11.s + 0.1} almaT={M.alma} perdaoT={M.perdao} /> },
  { a: F12.s, b: F12.e + 0.2, draw: (t) => <StageRaio t={t} a={F12.s} raios={[M.troveja - 0.05, M.socorro]} texto="🆘 A MÃE DO OURO CHAMANDO" textoT={M.chamando} /> },
  { a: F13.s + 0.1, b: F13.e + 0.2, draw: (t) => <StageEstouro t={t} a={F13.s + 0.1} boomT={M.estoura} mudaT={M.mudando - 0.3} /> },
  { a: F15.s + 0.1, b: F15.e + 0.3, draw: (t) => <StageBravos t={t} a={F15.s + 0.1} temporalT={M.brabos - 0.2} chapeuT={M.teima} /> },
  { a: F17.s - 0.1, b: F17.e + 0.2, draw: (t) => <StageBolaFogo t={t} a={F17.s - 0.1} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const KIDS = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 830, y: 1560, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 300, y: 1460, z, ease });
const SHOTS: Shot[] = [
  { at: 0, x: 520, y: 1300, z: 1.12 },
  CARD(M.raios - 0.7, 0.6),
  KIDS(F2.s, 0.4),
  CARD(M.simoes - 0.5, 0.6),
  CARD(F4.s, 0.5),
  CARD(F7.s, 0.5),
  KIDS(F8.s, 0.35, 1.36),
  CARD(F9.s, 0.5),
  KIDS(F10.s, 0.35, 1.36),
  CARD(F11.s, 0.6),
  CARD(F12.s, 0.5),
  CARD(F13.s, 0.5),
  KIDS(F14.s, 0.4, 1.36),
  CARD(F15.s, 0.5),
  CARD(F17.s - 0.2, 0.5),
  LAU(F18.s, 0.4),
  { at: M.cusco - 0.2, x: 560, y: 1480, z: 1.32, ease: 0.6 }, // pertinho do Cusco tremendo no selo
  WIDE(F20.s, 0.6),
];
const PUNCHES = [M.estoura, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'squint'], [F1.e, 'smile'], [F3.s, 'talk'], [F4.s, 'squint'], [F7.s, 'stern'], [F8.s, 'wink'], [F9.s, 'talk'], [F11.s, 'smile'], [F12.s, 'stern'], [F13.s, 'shock'], [F14.s, 'squint'], [F15.s, 'stern'], [F17.s, 'smile'], [F18.s, 'laugh'], [M.cusco - 0.6, 'delight'], [SELO, 'laugh'], [F20.s, 'talk'], [F20.e, 'wink']];
const LARM: [number, ArmPose][] = [[0, 'down'], [M.raios - 0.2, 'pointUp'], [F1.e, 'down'], [M.simoes - 0.2, 'pointUp'], [F3.e, 'down'], [F4.s, 'wag'], [F4.e, 'down'], [F9.s, 'pointSide'], [F9.e, 'down'], [M.troveja - 0.2, 'pointUp'], [F12.e, 'down'], [F13.s, 'pointSide'], [F13.e, 'down'], [F15.s, 'wag'], [F15.e, 'down'], [F18.s, 'thumbsUp'], [F18.e, 'down'], [M.cusco - 0.2, 'pointDown'], [SELO + 0.6, 'down'], [M.proximo, 'pointSide'], [F20.e, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'shock'], [F1.e, 'smug'], [F2.s, 'talk'], [F2.e, 'smug'], [F4.s, 'smile'], [F7.s, 'shock'], [F8.s, 'talk'], [F8.e, 'shock'], [F9.e, 'smile'], [F12.s, 'shock'], [F13.e, 'smile'], [F14.s, 'talk'], [F14.e, 'shock'], [F17.e, 'laugh'], [F19.s, 'shock'], [SELO, 'laugh'], [F20.e, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [F1.e, 'cross'], [F4.s, 'down'], [F8.s, 'shrug'], [F8.e, 'down'], [F14.s, 'present'], [F14.e, 'down'], [F20.e, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'shock'], [F2.s, 'smile'], [F4.s, 'shock'], [F7.e, 'smile'], [F10.s, 'talk'], [F10.e, 'smile'], [F12.s, 'shock'], [F13.e, 'smile'], [F15.s, 'shock'], [F17.s, 'talk'], [F17.e, 'smile'], [F18.s, 'laugh'], [F19.s, 'shock'], [SELO, 'laugh'], [F20.e, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F10.s, 'present'], [F10.e, 'down'], [F17.s, 'count'], [F17.e, 'down'], [F20.e, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 300 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#8E1B1B', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.45)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['fogo_puf', 0.5, 0.3],
  ...RAIOS.map((r): [string, number, number] => ['trovao', r, 0.5]),
  ['whoosh', M.simoes - 0.45, 0.15],
  ['riser', M.castigo - 0.3, 0.12], ['boom', M.pedra, 0.25],
  ['pop', M.rocha, 0.2], ['pop', M.terra, 0.2], ['pop', M.mato, 0.2], ['toin', M.olhos - 0.4, 0.2],
  ['riser', M.ouro - 0.8, 0.15], ['plim', M.ouro, 0.25],
  ['sino', M.alma, 0.15], ['ding', M.perdao, 0.15],
  ['boom', M.estoura, 0.5], ['whoosh', M.mudando - 0.3, 0.3],
  ['vento', M.brabos - 0.3, 0.3], ['chuva', M.temporal, 0.18], ['boing', M.teima, 0.15],
  ['whoosh', F17.s + 0.1, 0.25],
  ['patinhas', M.cusco, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['ganido', SELO + 0.6, 0.25], ['patinhas', SELO + 1.3, 0.25],
  ['plim', M.proximo, 0.22],
];

export const Video15: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const fogo = 1;
  const fl = flash(t);
  const pHop = jump(t, F20.e, 0.4, 90);
  const gHop = jump(t, F20.e + 0.1, 0.4, 90);
  /* Cusco: com medo da noite no começo; quietinho e triste na história; no selo sai tremendo e aprova */
  const C_GO = M.cusco + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME);
  const cX = t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 560], [C_BACK, 560], [C_HOME, CX]]) : CX;
  const cDir = t > C_GO && t < C_STOP ? -1 : 1;
  const medo = t < F18.s || t > F19.s;
  const tremor = medo ? Math.sin(t * 55) * (t > C_STOP && t < C_BACK ? 5 : 3.5) : 0;
  /* tapa os olhos na parte dos "olhos" de pedra, no temporal e depois do selo; pula de susto a cada raio */
  const olhos = (t > M.olhos - 0.6 && t < F8.e) || (t > M.brabos - 0.3 && t < F15.e) || (t > SELO + 0.5 && t < C_BACK);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : Math.max(0, ...RAIOS.map((r) => jump(t, r + 0.05, 0.35, 60)));
  const tilt = t >= C_STOP && t <= C_BACK ? -18 : medo ? -8 + Math.sin(t * 2) * 4 : 10;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <radialGradient id="v15luz" gradientUnits="userSpaceOnUse" cx={FOGO_X} cy={1760} r={1100}>
            <stop offset="0" stopColor="#FF9A3C" stopOpacity={0.08} />
            <stop offset="0.35" stopColor="#1A1030" stopOpacity={0.18} />
            <stop offset="1" stopColor="#05060E" stopOpacity={0.62} />
          </radialGradient>
        </defs>
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <NoiteCauso t={t} fogo={fogo} fogoX={FOGO_X} cenario="serros" raio={fl} ouro={t > M.ouro && t < F12.s ? clamp((t - M.ouro) / 0.6) : 0} />
          <g transform={`translate(${LX},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2) * 2} walk={0} hop={0} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX + tremor},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={olhos ? 1 : 0} /></g>
            )}
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          <rect x={-600} y={-600} width={2280} height={3120} fill="url(#v15luz)" />
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#015" cat="🔥 DOMINGO DE CAUSO" />
      <BigText t={t} start={0} end={2.6} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={M.lenda - 0.1} b={M.simoes - 0.4} text="📖 É LENDA!" kind="warn" />
      <Chip t={t} a={M.cusco - 0.1} b={SELO - 0.1} text="🐕 TU APROVA A HISTÓRIA, CUSCO?" kind="warn" />
      {t >= M.proximo + 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, M.proximo + 0.2, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50, color: MUST }}>🔥 PRÓXIMO CAUSO?</div>
            <div style={{ fontSize: 50, marginTop: 6 }}>🐍 M'BOITATÁ</div>
            <div style={{ fontSize: 50 }}>🦎 SALAMANCA DO JARAU</div>
            <div style={{ fontSize: 50 }}>🌙 LUNAR DE SEPÉ</div>
            <div style={{ fontSize: 36, marginTop: 10, color: MUST }}>VOTA NOS STORIES 👆</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#015" tema="MÃE DO OURO" cy={860} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F17.s - 0.05)} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={(t > SELO - 0.2 && t < SELO + 1.9) || t > M.proximo} />
      {t > DURATION_15 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_15 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v15_voz.mp3')} />
      <Audio src={staticFile('audio/v15_musica.mp3')} volume={0.7} />
      <Audio src={staticFile('sfx/grilos.wav')} loop volume={0.05} />
      <Audio src={staticFile('sfx/fogo.wav')} loop volume={0.1} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
