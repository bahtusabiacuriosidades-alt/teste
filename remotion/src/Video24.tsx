import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { NoiteCauso } from './scenes/Causo';
import { StageMeninoLunar, StageLuzGuia, StageTratado, StageTerraDono, StageApagou, StageCeu, StageLivroSepe } from './scenes/Sepe';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, Clima, flash } from './ritmo';
import rms24 from './data/v24/rms.json';
import words24 from './data/v24/words.json';
import falas24 from './data/v24/falas.json';

/* #024 (curto, vertical) — Domingo de Causo: O Lunar de Sepé. Os 4 personagens, cenário novo (ruínas das Missões
   com o Cruzeiro do Sul). Lenda primeiro, origem no fim; morte do Sepé só dita (a lua apaga), em tom sóbrio. */
const rms = makeVoice(rms24 as number[]);
const FALAS = falas24 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words24 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17] = Array.from({ length: 17 }, (_, i) => Fa(i + 1));
const SELO = F17.e + 0.35;
export const DURATION_24 = SELO + 2.7;
export const POPUPS_24 = [F2.s + 0.5, F16.s + 0.5];
const M = {
  lunar1: W('lunar', 0), estrelas: W('estrelas', 0), marq: W('marquinha', F3.s), missoes: W('Missões', F3.s), sepe: W('Sepé', F3.s),
  brilhava: W('brilhava', F5.s), lanterna: W('lanterna', F6.s), guerra: W('guerra', F7.s), acordo: W('acordo', F7.s), dono: W('dono', F8.s),
  gabriel: W('Gabriel', F10.s), apagou: W('apagou', F10.s + 2), tirou: W('tirou', F12.s), ceu: W('céu', F12.s), perder: W('perder', F12.s),
  saoSepe: W('São', F14.s), cidade: W('cidade', F14.s), simoes: W('Simões', F15.s), herois: W('Heróis', F15.s), proximo: W('Próximo', F16.s), cusco: W('Cusco', F17.s),
};
const SOB_A = F10.s - 0.2, SOB_B = F11.e + 0.4;
const sober = (t: number) => t > SOB_A && t < SOB_B;
const GLOSS_HITS = glossHits(WORDS, ['bah', 'guria']);
/* o Cruzeiro do Sul: acende no gancho (o fato na tela), apaga, e volta dourado de vez na virada */
const cruzeiroAt = (t: number) => (t < F2.s + 0.6 ? clamp((t - 0.3) / 1.2) * clamp((F2.s + 0.6 - t) / 0.6) : clamp((t - M.ceu) / 1.6));

const GROUND = 1868;
const FOGO_X = 470;
const LX = 220, PX = 700, GX = 950, CX = 830;
const LS = 0.38, PS = 0.38, GS = 0.4;

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.marq - 0.3, b: F3.e + 0.2, draw: (t) => <StageMeninoLunar t={t} a={M.marq - 0.3} nomeT={M.sepe - 0.1} /> },
  { a: F5.s, b: F5.e + 0.2, draw: (t) => <StageLuzGuia t={t} a={F5.s} /> },
  { a: F7.s, b: F7.e + 0.1, draw: (t) => <StageTratado t={t} a={F7.s} linhaT={M.acordo - 0.2} /> },
  { a: F8.s, b: F8.e + 0.4, draw: (t) => <StageTerraDono t={t} a={F8.s} /> },
  { a: F10.s, b: F11.e + 0.2, draw: (t) => <StageApagou t={t} a={F10.s} apagaT={M.apagou - 0.1} /> },
  { a: F12.s, b: M.perder - 0.3, draw: (t) => <StageCeu t={t} a={F12.s} sobeT={M.tirou} /> },
  { a: F15.s, b: F15.e + 0.2, draw: (t) => <StageLivroSepe t={t} a={F15.s} heroiT={M.herois - 0.1} /> },
];
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const KIDS = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 830, y: 1560, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 300, y: 1460, z, ease });
const SKY = (at: number, ease?: number): Shot => ({ at, x: 740, y: 640, z: 1.0, ease });
const BASE: Shot[] = [
  SKY(0),
  WIDE(F1.e - 0.2, 0.9),
  KIDS(F2.s, 0.4),
  CARD(M.marq - 0.5, 0.6),
  KIDS(F4.s, 0.35, 1.36),
  CARD(F5.s, 0.5),
  KIDS(F6.s, 0.35, 1.36),
  CARD(F7.s, 0.5),
  CARD(F8.s, 0.3),
  KIDS(F9.s, 0.35, 1.36),
  CARD(F10.s, 1.0),
  CARD(F12.s, 0.5),
  SKY(M.perder - 0.4, 1.2), // a câmera sobe pro céu: o Cruzeiro do Sul dourado
  KIDS(F13.s + 0.6, 0.5, 1.25),
  WIDE(F14.s, 0.5),
  CARD(F15.s, 0.5),
  WIDE(F16.s, 0.5),
  { at: M.cusco - 0.2, x: 560, y: 1480, z: 1.32, ease: 0.6 },
];
const SHOTS = ritmoShots(BASE, WORDS, {
  gap: 1.1,
  skip: [[0, F2.s], [SOB_A, SOB_B], [F12.s, F13.e], [F17.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    if (cardAt(t)) return { at: 0, ...[{ x: 560, y: 840, z: 1.1 }, { x: 530, y: 810, z: 1.04, r: -1 }, { x: 590, y: 850, z: 1.08, r: 1 }][k % 3] };
    const q = quem(t);
    if (q === 'P') return { at: 0, ...[{ x: 700, y: 1520, z: 1.45 }, { x: 560, y: 1420, z: 1.25 }, { x: 760, y: 1540, z: 1.32, r: 1 }][k % 3] };
    if (q === 'G') return { at: 0, ...[{ x: 930, y: 1520, z: 1.45 }, { x: 800, y: 1440, z: 1.28 }, { x: 900, y: 1540, z: 1.32, r: -1 }][k % 3] };
    return { at: 0, ...[{ x: 300, y: 1420, z: 1.42 }, { x: 480, y: 1460, z: 1.25 }, { x: 380, y: 1360, z: 1.18, r: -1 }][k % 3] };
  },
});
const PUNCHES = [M.dono, M.ceu + 0.4, SELO];
const TAGS: Tag[] = [
  { at: M.lanterna - 0.05, txt: 'LANTERNA NA TESTA', side: 'R' },
  { at: W('Cruzeiro', F13.s) - 0.05, txt: 'CRUZEIRO DO SUL', sub: 'A LUA DO SEPÉ', side: 'L', dur: 1.6 },
  { at: M.saoSepe - 0.05, txt: 'SÃO SEPÉ', sub: 'TEM ATÉ CIDADE NO RS', side: 'R', dur: 1.8 },
];
const FLASHES = [M.dono, M.ceu + 0.3];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'squint'], [F1.e, 'smile'], [F3.s, 'talk'], [F5.s, 'squint'], [F6.s, 'laugh'], [F7.s, 'stern'], [F8.s, 'stern'], [F9.e, 'sad'], [SOB_B, 'squint'], [F12.s, 'talk'], [M.ceu, 'smile'], [F14.s, 'talk'], [F15.s, 'talk'], [F16.s, 'delight'], [M.cusco - 0.6, 'delight'], [SELO, 'laugh']];
const LARM: [number, ArmPose][] = [[0, 'pointUp'], [F1.e, 'down'], [M.marq - 0.2, 'pointSide'], [F3.e, 'down'], [M.brilhava - 0.2, 'pointUp'], [F5.e, 'down'], [F7.s, 'wag'], [F7.e, 'down'], [M.dono - 0.3, 'pointUp'], [F8.e, 'down'], [M.tirou - 0.2, 'pointUp'], [F13.e, 'down'], [F15.s, 'pointSide'], [F15.e, 'down'], [M.proximo, 'pointSide'], [F16.e, 'thumbsUp'], [M.cusco - 0.2, 'pointDown'], [SELO + 0.6, 'thumbsUp']];
const PEXPR: [number, PiaExpr][] = [[0, 'shock'], [F1.e, 'smile'], [F4.s, 'talk'], [F4.e, 'smile'], [F6.s, 'laugh'], [F6.e, 'smile'], [F8.s, 'shock'], [SOB_A, 'pout'], [F11.s, 'pout'], [M.ceu, 'shock'], [F13.e, 'smile'], [F17.s, 'shock'], [SELO, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [F4.s, 'shrug'], [F4.e, 'down'], [F6.s, 'cheer'], [F6.e, 'down'], [M.ceu + 0.2, 'present'], [F13.e + 0.3, 'down'], [F16.e, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'shock'], [F2.s, 'talk'], [F2.e, 'smile'], [F8.s, 'shock'], [F9.s, 'sad'], [F11.e, 'sad'], [M.ceu, 'shock'], [F13.s, 'laugh'], [F13.e, 'smile'], [F17.s, 'shock'], [SELO, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F2.s, 'shrug'], [F2.e, 'down'], [M.ceu + 0.2, 'present'], [F13.e + 0.3, 'down'], [F16.e, 'cheer']];

const SFX: [string, number, number][] = [
  ['plim', M.estrelas, 0.25], ['whoosh', M.lunar1 + 0.1, 0.2],
  ['sino', M.sepe - 0.1, 0.15], ['riser', M.brilhava - 0.6, 0.12], ['plim', M.brilhava, 0.2],
  ['boing', M.lanterna, 0.15], ['tictac', M.guerra, 0.1], ['whoosh', M.acordo - 0.2, 0.2],
  ['boom', M.dono, 0.4], ['vento', F10.s, 0.15], ['ganido', M.apagou + 0.5, 0.2],
  ['riser', M.tirou - 0.3, 0.2], ['plim', M.ceu + 0.3, 0.3], ['sino', M.ceu + 0.6, 0.2], ['ganido', F13.e + 0.1, 0.18],
  ['pop', M.saoSepe, 0.2], ['whoosh', F15.s, 0.2], ['ding', M.herois, 0.25],
  ['plim', M.proximo, 0.22],
  ['patinhas', M.cusco, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['ganido', SELO + 0.6, 0.25], ['patinhas', SELO + 1.3, 0.25],
];

export const Video24: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F6.s, 0.4, 70) + jump(t, F16.e, 0.4, 90);
  const gHop = jump(t, F13.s, 0.4, 80) + jump(t, F16.e + 0.1, 0.4, 90);
  /* Cusco: medo da noite; quietinho e triste no trecho sóbrio; no selo sai tremendo e aprova */
  const C_GO = M.cusco + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME);
  const cX = t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 560], [C_BACK, 560], [C_HOME, CX]]) : CX;
  const cDir = t > C_GO && t < C_STOP ? -1 : 1;
  const medo = !sober(t) && !(t > F6.s && t < F6.e + 1);
  const tremor = medo ? Math.sin(t * 55) * (t > C_STOP && t < C_BACK ? 5 : 3) : 0;
  const olhos = (t > M.dono - 0.2 && t < F8.e + 0.4) || (t > SELO + 0.5 && t < C_BACK);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.dono, 0.35, 60);
  const tilt = t >= C_STOP && t <= C_BACK ? -18 : sober(t) ? 18 : -8 + Math.sin(t * 2) * 4;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <defs>
          <radialGradient id="v24luz" gradientUnits="userSpaceOnUse" cx={FOGO_X} cy={1760} r={1100}>
            <stop offset="0" stopColor="#FF9A3C" stopOpacity={0.08} />
            <stop offset="0.35" stopColor="#1A1030" stopOpacity={0.16} />
            <stop offset="1" stopColor="#05060E" stopOpacity={0.55} />
          </radialGradient>
        </defs>
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={sober(t) ? 0.4 : 0.6}>
          <NoiteCauso t={t} fogo={sober(t) ? 0.75 : 1} fogoX={FOGO_X} cenario="missoes" cruzeiro={cruzeiroAt(t)} />
          <g transform={`translate(${LX},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={sober(t) ? 0 : Math.sin(t * 2) * 2} walk={0} hop={0} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={sober(t) ? 10 : quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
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
              tilt={sober(t) ? -8 : quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          <rect x={-600} y={-600} width={2280} height={3120} fill="url(#v24luz)" />
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <Clima t={t} a={SOB_A} b={SOB_B} cor="radial-gradient(circle at 50% 45%, rgba(110,150,220,.5), rgba(20,40,110,.65))" />
      <Clima t={t} a={M.ceu} b={F13.e + 0.6} cor="radial-gradient(circle at 70% 25%, rgba(255,210,110,.55), rgba(255,150,40,.25))" max={0.8} />
      {FLASHES.some((f) => flash(t, f) > 0) && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: Math.max(...FLASHES.map((f) => flash(t, f, 0.45))) }} />}
      <HUD num="#024" cat="🔥 DOMINGO DE CAUSO" />
      {/* abertura nova: o fato escrito desde o 1º quadro */}
      {t < F1.e + 0.3 && (
        <div style={{ position: 'absolute', left: 40, right: 40, top: 255, textAlign: 'center', opacity: clamp((F1.e + 0.3 - t) / 0.3) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 32, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '12px #0A0A1A', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            O CRUZEIRO DO SUL É<br /><span style={{ color: MUST, fontSize: 70 }}>O LUNAR DE UM GUERREIRO?</span>
          </div>
        </div>
      )}
      {t > M.cusco - 0.1 && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, M.cusco - 0.1)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 40, border: '4px solid #fff' }}>TU APROVA A HISTÓRIA, CUSCO?</div>
        </div>
      )}
      {t >= M.proximo + 0.2 && t < F17.s - 0.1 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, M.proximo + 0.2, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.92)', borderRadius: 34, padding: '26px 44px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.18 }}>
            <div style={{ fontSize: 50, color: MUST }}>🔥 PRÓXIMO CAUSO?</div>
            <div style={{ fontSize: 50, marginTop: 8 }}>M'BOITATÁ</div>
            <div style={{ fontSize: 50 }}>LOBISOMEM</div>
            <div style={{ fontSize: 50 }}>MULA SEM CABEÇA</div>
            <div style={{ fontSize: 36, marginTop: 10, color: MUST }}>VOTA NOS STORIES 👆</div>
          </div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > F16.s} />
      <SeloCusco t={t} at={SELO} num="#024" tema="LUNAR DE SEPÉ" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > M.proximo} />
      {t > DURATION_24 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_24 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v24_voz.mp3')} />
      <Audio src={staticFile('audio/v24_musica.mp3')} volume={(f) => { const tt = f / FPS; return 0.7 * kf(tt, [[SOB_A - 0.6, 1], [SOB_A, 0.35], [SOB_B, 0.35], [SOB_B + 0.8, 1]]); }} />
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
