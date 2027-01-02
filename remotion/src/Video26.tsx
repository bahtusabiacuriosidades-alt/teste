import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { SantaMariaWorld, StageDino, MetricGuinness, StageStauri, StageCoracao, StageAcampamento, StageTrilhos, StageGare, MetricUFSM } from './scenes/SantaMaria';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms26 from './data/v26/rms.json';
import words26 from './data/v26/words.json';
import falas26 from './data/v26/falas.json';

/* #026 (curto, vertical) — Sexta das cidades: Santa Maria (vencedora da enquete, 67%). Lauro, Piá e o Cusco no cenário novo
   SantaMariaWorld (barranco vermelho com fósseis, a Gare ao fundo, trem passando). Abertura nova: fato escrito desde o 1º quadro.
   Selo do Cusco só no final; fecho "comenta a tua cidade". Fala do Cusco reaproveitada do #017. */
export const DURATION_26 = 84.4;
const rms = makeVoice(rms26 as number[]);
const FALAS = falas26 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkOf = (q: string) => (t: number) => (quem(t) === q ? rms(t) : 0);
const talkL = talkOf('L'), talkP = talkOf('P');
const WORDS = words26 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15] = Array.from({ length: 15 }, (_, i) => Fa(i + 1));
export const SELO_26 = F15.e + 0.35;
export const POPUPS_26 = [F2.s + 0.5, F14.s + 0.5];
const SELO = SELO_26;
const M = {
  dino: W('dinossauros', 0), guin: W('Guinness', F3.s), n233: W('233', F3.s), stauri: W('Staurikosaurus', F4.s), primeiro4: W('primeiro', F4.s),
  cavando: W('cavando', F5.s), coracao: W('Coração', F6.s), centro: W('centro', F6.s), y1797: W('1797', F7.s), acamp: W('acampamento', F7.s),
  trem: W('trem', F9.s), y1884: W('1884', F9.s), maior: W('maior', F9.s), museu: W('museu', F10.s), deco: W('déco', F10.s),
  estud: W('estudante', F12.s), y1960: W('1960', F12.s), primeira: W('primeira', F12.s), braba: W('braba', F13.s), comenta: W('Comenta', F14.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 770, CX = 980;
const LS = 0.38, PS = 0.38;
/* o Lauro entra pela coxilha, a passo largo */
const LX = (t: number) => kf(t, [[0, -140], [2.2, 280]]);
const lauroWalk = (t: number) => (t < 2.2 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: -1.5, b: F1.e + 0.25, draw: (t) => <StageDino t={t} /> },
  { a: F3.s, b: F3.e + 0.2, draw: (t) => <MetricGuinness t={t} a={F3.s} numT={M.n233} /> },
  { a: F4.s, b: F4.e + 0.2, draw: (t) => <StageStauri t={t} a={F4.s} anoT={M.primeiro4} /> },
  { a: F6.s, b: F6.e + 0.2, draw: (t) => <StageCoracao t={t} a={F6.s} /> },
  { a: F7.s, b: F7.e + 0.5, draw: (t) => <StageAcampamento t={t} a={F7.s} anoT={M.y1797} /> },
  { a: F9.s + 0.6, b: F9.e + 0.2, draw: (t) => <StageTrilhos t={t} a={F9.s + 0.6} anoT={M.y1884} maiorT={M.maior} /> },
  { a: F10.s, b: F10.e + 0.2, draw: (t) => <StageGare t={t} a={F10.s} museuT={M.museu} decoT={M.deco - 0.2} /> },
  { a: F12.s + 0.8, b: F12.e + 0.3, draw: (t) => <MetricUFSM t={t} a={F12.s + 0.8} anoT={M.y1960} primT={M.primeira} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number, z = 1.05): Shot => ({ at, x: 560, y: 830, z, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 770, y: 1530, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 330, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 900, z: 1.02 },
  PIA(F2.s - 0.1, 0.3),
  CARD(F3.s, 0.45),
  CARD(F4.s, 0.45, 1.1),
  { at: F5.s, x: 900, y: 1560, z: 1.45, ease: 0.3 },
  CARD(F6.s, 0.45),
  CARD(F7.s, 0.45, 1.1),
  PIA(F8.s, 0.3, 1.5),
  { at: F9.s, x: 700, y: 1130, z: 1.1, ease: 0.5 },
  CARD(F9.s + 0.6, 0.45),
  CARD(F10.s, 0.45, 1.1),
  PIA(F11.s, 0.3),
  LAU(F12.s, 0.3),
  CARD(F12.s + 0.8, 0.45),
  PIA(F13.s, 0.3, 1.45),
  WIDE(F14.s, 0.6),
  { at: F15.s, x: 640, y: 1500, z: 1.2, ease: 0.4 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.dino, M.n233, M.y1884, M.y1960, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F2.s, 'laugh'], [F3.s, 'talk'], [M.n233, 'delight'], [F4.s, 'talk'], [F5.s, 'laugh'], [F6.s, 'talk'], [F7.s, 'talk'], [F8.s, 'smile'], [F9.s, 'delight'], [F9.s + 1, 'talk'], [F10.s, 'talk'], [F11.s, 'smile'], [F12.s, 'laugh'], [F12.s + 1.2, 'talk'], [F13.s, 'laugh'], [F14.s, 'talk'], [F15.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.2, 'pointSide'], [F1.e, 'down'], [M.n233 - 0.2, 'pointUp'], [F3.e, 'down'], [F4.s, 'pointSide'], [F4.e, 'down'], [M.coracao - 0.2, 'pointDown'], [F6.e, 'down'], [M.y1797 - 0.2, 'pointUp'], [F7.e, 'down'], [M.trem, 'pointSide'], [M.y1884, 'pointUp'], [F9.e, 'down'], [M.museu, 'pointSide'], [F10.e, 'down'], [M.y1960 - 0.2, 'pointUp'], [M.primeira, 'thumbsUp'], [F12.e, 'down'], [M.comenta, 'pointDown'], [F14.e, 'down'], [F15.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.dino, 'shock'], [F2.s, 'shock'], [F2.e, 'smile'], [M.n233, 'shock'], [F3.e, 'smile'], [F5.s, 'laugh'], [F5.e, 'smile'], [M.coracao, 'smile'], [F8.s, 'shock'], [F8.e, 'smile'], [M.y1884, 'laugh'], [F11.s, 'talk'], [F11.e, 'smile'], [M.estud, 'laugh'], [F13.s, 'laugh'], [F14.s, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'down'], [M.n233, 'cheer'], [F3.e, 'down'], [F5.s, 'present'], [F5.e, 'down'], [F8.s, 'shrug'], [F8.e, 'down'], [M.y1884, 'cheer'], [F9.e, 'down'], [F11.s, 'hips'], [F11.e, 'down'], [F13.s, 'count'], [M.braba, 'cheer'], [F13.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['vento', 0.0, 0.08], ['boom', M.dino, 0.22],
  ...[0.3, 0.9, 1.5, 2.0].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['toin', F2.s + 0.1, 0.2],
  ['whoosh', F3.s, 0.18], ['riser', M.guin - 0.5, 0.12], ['ding', M.n233, 0.24], ['aplauso', M.n233 + 0.3, 0.16],
  ['whoosh', F4.s, 0.18], ['pop', M.primeiro4, 0.24],
  ...[0, 0.35, 0.7, 1.05, 1.4].map((p): [string, number, number] => ['pop', M.cavando + p, 0.12]), ['latido_cusco2', F5.e, 0.2],
  ['whoosh', F6.s, 0.18], ['tictac', M.coracao, 0.14],
  ['whoosh', F7.s, 0.18], ['ding', M.y1797, 0.24], ['apito', M.acamp, 0.1],
  ['boing', F8.s + 0.1, 0.18],
  ['caminhao', F9.s, 0.08], ['apito', M.trem, 0.2], ['whoosh', F9.s + 0.6, 0.18], ['ding', M.y1884, 0.24], ['boom', M.maior, 0.16],
  ['whoosh', F10.s, 0.18], ['sino', M.museu, 0.2], ['plim', M.deco, 0.22],
  ['toin', F11.s + 0.1, 0.18],
  ['whoosh', F12.s + 0.8, 0.18], ['ding', M.y1960, 0.24], ['aplauso', M.primeira + 0.3, 0.22],
  ['acerto', M.braba, 0.2],
  ['pop', M.comenta, 0.24],
  ['patinhas', F15.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video26: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.35)) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.35, 40) + jump(t, M.n233, 0.35, 60) + jump(t, M.y1884, 0.35, 50) + jump(t, M.braba, 0.35, 60) + jump(t, SELO + 0.1, 0.4, 70);
  const lHop = jump(t, M.n233, 0.3, 26) + jump(t, M.y1960, 0.3, 22);
  /* Cusco: sentado à direita; no "o Cusco tá cavando" cava (pata e terra voando); no fim corre pro meio, late e o selo carimba */
  const SELO_X = 640;
  const S_GO = F15.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cava = t > M.cavando - 0.6 && t < F5.e + 0.8;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : 0;
  const tilt = t >= S_STOP ? -18 : cava ? 14 : Math.sin(t * 1.5) * 6;
  const trem = clamp((t - (F9.s - 0.3)) / 4.5);
  return (
    <AbsoluteFill style={{ backgroundColor: '#F2B36A' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <SantaMariaWorld t={t} trem={trem > 0 && trem < 1 ? trem : 0} />
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform="scale(-0.45,0.45)"><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={cava ? Math.abs(Math.sin(t * 12)) : 0} /></g>
            )}
            {cava && Array.from({ length: 8 }).map((_, i) => { const p = (t * 1.6 + i / 8) % 1; return <ellipse key={i} cx={-30 - p * 160 + (i % 3) * 20} cy={-20 - Math.sin(p * Math.PI) * 140} rx={12} ry={8} fill="#8E3A22" opacity={1 - p} />; })}
            {cava && t > M.cavando && <g transform={`translate(-150,-30) rotate(-20) scale(${pop(t, M.cavando + 0.3, 0.3) * 0.5})`}><rect x={-70} y={-10} width={140} height={20} rx={10} fill="#F2E6C8" stroke="#6B4A2E" strokeWidth={4} />{[[-72, -10], [-72, 10], [72, -10], [72, 10]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={14} fill="#F2E6C8" stroke="#6B4A2E" strokeWidth={4} />)}</g>}
          </g>
          {card && <g transform={`translate(${card.a < 0 ? 700 : 560},${(card.a < 0 ? 1030 : 780) + (1 - cIn) * 50}) scale(${(card.a < 0 ? 0.6 : 0.82) * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#026" cat="🏙️ CIDADES GAÚCHAS" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F1.e + 0.25 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 270, textAlign: 'center', opacity: clamp((F1.e + 0.25 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, transform: 'rotate(-2deg)' }}>BAH, TU SABIA? · SANTA MARIA</div>
          <div style={{ marginTop: 12, fontFamily: FONT, fontWeight: 900, fontSize: 76, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            OS DINOSSAUROS MAIS ANTIGOS
            <div style={{ color: MUST, fontSize: 80, transform: `scale(${t < M.dino - 0.15 ? 1 : 1 + 0.15 * (1 - pop(t, M.dino - 0.15, 0.25))})` }}>DO MUNDO?! 🦖</div>
          </div>
        </div>
      )}
      {t >= F14.s && t < F15.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F13.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>A TUA CIDADE</div>
            <div style={{ fontSize: 30, marginTop: 6, color: '#D8CFC0' }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      {t > F15.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F15.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#026" tema="SANTA MARIA" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_26 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_26 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v26_voz.mp3')} />
      <Audio src={staticFile('audio/v26_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
