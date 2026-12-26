import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CORES_CAXIAS, GRENA, GRENA_C, AZUL_CX, TIME_CAXIAS, TIME_GREMIO } from './scenes/CaxiasFut';
import { Ficha, PlacarGols, StagePenalti, AZUL_GR, VERDE_JU } from './scenes/CaxiasFut2';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco, Glossario } from './ui/Overlays';
import { ritmoShots, Tags, Tag, Clima, flash } from './ritmo';
import rmsV from './data/v19b/rms.json';
import wordsV from './data/v19b/words.json';
import falasV from './data/v19b/falas.json';

/* #019 v2 (23/12/2026, pedido do usuário): história refeita com gancho "o Tite x o Ronaldinho", mais curiosidades
   (Flamengo, Ronaldinho 11 gols, Zinho tetra, pressão do Juventude campeão da Copa do Brasil, Centenário = 100 anos
   da imigração italiana), placar gol a gol e o pênalti do Ronaldinho em câmera lenta. Versão dinâmica: cortes curtos,
   tarjas sem emoji, clima e flashes. Roteiro: roteiro-video-19b-caxias-futebol.md. Selo do Cusco só no final (fala 19). */
const rms = makeVoice(rmsV as number[]);
const FALAS = falasV as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const WORDS = wordsV as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => {
  const r = WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word));
  if (!r) throw new Error('palavra não achada: ' + word + ' @' + after);
  return r.s;
};
const FONT = 'Montserrat, sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19] = Array.from({ length: 19 }, (_, i) => Fa(i + 1));
export const SELO_19B = F19.e + 0.35;
export const DURATION_19B = F19.e + 3.0;
export const POPUPS_19B = [F2.s + 0.5, F18.s + 0.5];
const SELO = SELO_19B;
const M = {
  final: W('final?', 0), tite: W('Tite', F3.s), flamengo: W('Flamengo', F3.s), nunca: W('nunca', F3.s),
  favorito: W('favorito!', F4.s), ronaldinho: W('Ronaldinho', F5.s), zinho: W('Zinho', F5.s),
  pressao: W('Pressão!', F7.s), juventude: W('Juventude', F7.s), torcida: W('torcida', F7.s),
  primeiro: W('Primeiro', F8.s), homenagem: W('homenagem', F8.s),
  gol1: W('Gol', F10.s), gol2: W('um', F10.s + 1.5), gol3: W('um!', F10.s), tres: W('Três', F10.s),
  olimpico: W('Olímpico', F12.s), finzinho: W('finzinho', F12.s), penalti: W('pênalti', F12.s),
  quem: W('bateu?', F13.s), ajeita: W('Ajeitou', F14.s), corre: W('correu', F14.s), bate: W('bateu', F14.s), pegou: W('pegou!', F14.s),
  pegou2: W('Pegou!', F16.s), campeao: W('campeão', F16.s), vinho: W('vinho', F16.s),
  so: W('só', F17.s), comenta: W('Comenta', F18.s), mentira: W('Mentira', F2.s),
};
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 840;
const LS = 0.38, PS = 0.4;
const LX = (t: number) => kf(t, [[0, -120], [2.0, 250]]);
const lauroWalk = (t: number) => (t < 2.0 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: -1.5, b: F2.e + 0.1, draw: (t) => <PlacarGols t={t} a={-1.5} rotulo="FINAL DO GAUCHÃO 2000" casa={TIME_CAXIAS} fora={TIME_GREMIO} golsCasa={[-3, -3, -3]} fonte="jogo de ida · fonte: Jornal do Comércio" /> },
  { a: F3.s, b: F3.e + 0.2, draw: (t) => <Ficha t={t} a={F3.s} titulo="CAXIAS · GAUCHÃO 2000" cor={GRENA_C} fonte="fontes: Gazeta do Povo · Goal Brasil" linhas={[
    { at: M.tite - 0.1, big: 'TÉCNICO: TITE', small: 'DEPOIS, TÉCNICO DA SELEÇÃO' },
    { at: M.flamengo - 0.1, big: 'NASCEU "FLAMENGO"', small: 'EM 1935, EM CAXIAS DO SUL' },
    { at: M.nunca - 0.1, big: 'GAUCHÕES: 0', small: 'NUNCA TINHA GANHO UM', cor: MUST },
  ]} /> },
  { a: F5.s, b: F5.e + 0.2, draw: (t) => <Ficha t={t} a={F5.s} h={520} titulo="GRÊMIO: O FAVORITO" cor={AZUL_GR} fonte="fontes: RSSSF · Jornal do Comércio" linhas={[
    { at: M.ronaldinho - 0.1, big: 'RONALDINHO', small: '11 GOLS NO GAUCHÃO 2000' },
    { at: M.zinho - 0.1, big: 'ZINHO', small: 'CAMPEÃO DO MUNDO EM 1994' },
  ]} /> },
  { a: F7.s, b: F7.e + 0.2, draw: (t) => <Ficha t={t} a={F7.s} h={520} titulo="PRESSÃO NA SERRA" cor={GRENA_C} fonte="fonte: Jornal do Comércio" linhas={[
    { at: M.juventude - 0.1, big: 'JUVENTUDE', small: 'CAMPEÃO DA COPA DO BRASIL 1999', cor: VERDE_JU },
    { at: M.torcida - 0.1, big: 'TORCIDA GRENÁ', small: 'QUERIA UM TÍTULO' },
  ]} /> },
  { a: F8.s, b: F8.e + 0.2, draw: (t) => <Ficha t={t} a={F8.s} h={520} titulo="14/6/2000 · JOGO DE IDA" fonte="fontes: Goal Brasil · Wikipédia" linhas={[
    { at: M.primeiro + 0.4, big: 'CENTENÁRIO LOTADO', small: 'EM CAXIAS DO SUL', cor: GRENA_C },
    { at: M.homenagem - 0.1, big: '1875 → 1975', small: '100 ANOS DA IMIGRAÇÃO ITALIANA' },
  ]} /> },
  { a: F10.s - 0.1, b: F11.e + 0.1, draw: (t) => <PlacarGols t={t} a={F10.s - 0.1} rotulo="IDA · NO CENTENÁRIO" casa={TIME_CAXIAS} fora={TIME_GREMIO} golsCasa={[M.gol1, M.gol2, M.gol3]} fonte="fonte: Jornal do Comércio (ficha técnica)" /> },
  { a: F12.s, b: F12.e + 0.2, draw: (t) => <PlacarGols t={t} a={F12.s} rotulo="VOLTA · NO OLÍMPICO" casa={TIME_GREMIO} fora={TIME_CAXIAS} golsCasa={[]} selo="PÊNALTI PRO GRÊMIO!" seloT={M.penalti} fonte="fonte: Jornal do Comércio" /> },
  { a: F13.s, b: F15.e + 0.1, draw: (t) => <StagePenalti t={t} a={F13.s} ajeita={M.ajeita} corre={M.corre} bate={M.bate} pegou={M.pegou} /> },
  { a: F16.s, b: F16.e + 0.2, draw: (t) => <Ficha t={t} a={F16.s} h={520} titulo="CAMPEÃO GAÚCHO 2000" cor={MUST} fonte="fontes: Jornal do Comércio · Goal Brasil" linhas={[
    { at: M.campeao - 0.1, big: '1º GAUCHÃO', small: 'DA HISTÓRIA DO CAXIAS', cor: GRENA_C },
    { at: M.vinho - 0.2, big: 'FALTOU VINHO', small: 'NA SERRA, DE TANTA FESTA' },
  ]} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.4): Shot => ({ at, x: 810, y: 1530, z, ease });
const BASE_SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 830, z: 0.98 },
  PIA(F2.s - 0.1, 0.3),
  CARD(F3.s, 0.4), PIA(F4.s, 0.3), CARD(F5.s, 0.4), PIA(F6.s, 0.25, 1.5), CARD(F7.s, 0.4), CARD(F8.s, 0.35),
  PIA(F9.s, 0.25, 1.5), CARD(F10.s, 0.35), PIA(F11.s, 0.25, 1.55), CARD(F12.s, 0.4),
  { at: F13.s, x: 560, y: 800, z: 1.1, ease: 0.3 }, { at: M.bate, x: 520, y: 760, z: 1.3, ease: 0.9 }, { at: M.pegou + 0.1, x: 560, y: 820, z: 1.05, ease: 0.25 },
  CARD(F16.s, 0.4), PIA(F17.s, 0.35, 1.3), WIDE(F18.s, 0.6),
  { at: F19.s, x: 640, y: 1500, z: 1.2, ease: 0.4 },
] as Shot[]).sort((a, b) => a.at - b.at);
const cardAt = (t: number) => CARDS.find((c) => t >= c.a + 0.2 && t <= c.b - 0.2);
const CARD_V: Omit<Shot, 'at'>[] = [{ x: 560, y: 800, z: 1.2 }, { x: 530, y: 770, z: 1.12, r: -1 }, { x: 590, y: 830, z: 1.17, r: 1 }, { x: 560, y: 840, z: 1.06 }];
const L_V: Omit<Shot, 'at'>[] = [{ x: 330, y: 1400, z: 1.42 }, { x: 790, y: 1500, z: 1.32 }, { x: 420, y: 1380, z: 1.2, r: -1 }, { x: 560, y: 1250, z: 1.1, r: 1 }];
const SHOTS = ritmoShots(BASE_SHOTS, WORDS, {
  gap: 1.1,
  skip: [[0, F2.e + 0.2], [M.ajeita - 0.5, M.pegou + 0.6], [F19.s - 0.3, 99]],
  variant: (t, _cur, k) => {
    const c = cardAt(t);
    if (c && c.a < 0) return { at: 0, ...[{ x: 540, y: 980, z: 1.08 }, { x: 560, y: 900, z: 1.02, r: -1 }, { x: 520, y: 1000, z: 1.12, r: 1 }][k % 3] };
    if (c) return { at: 0, ...CARD_V[k % CARD_V.length] };
    if (quem(t) === 'P') return { at: 0, ...[{ x: 690, y: 1500, z: 1.45 }, { x: 330, y: 1420, z: 1.3 }, { x: 800, y: 1520, z: 1.28, r: 1 }][k % 3] };
    return { at: 0, ...L_V[k % L_V.length] };
  },
});
const TAGS: Tag[] = [
  { at: M.mentira - 0.05, txt: 'TITE × RONALDINHO', sub: 'NUMA FINAL', side: 'L', dur: 1.6 },
  { at: M.favorito - 0.6, txt: 'O FAVORITO?', side: 'L', dur: 1.2 },
  { at: F6.s, txt: 'E O CAXIAS?', side: 'L', dur: 1.2 },
  { at: F9.s, txt: 'E AÍ?!', side: 'L', dur: 1.0 },
  { at: F11.s, txt: 'CORAÇÃO GREMISTA', sub: 'SOFRENDO', side: 'L', dur: 1.3 },
  { at: M.so - 0.1, txt: 'SÓ DESSA VEZ?', side: 'L', dur: 1.3 },
];
const TENSAO: [number, number][] = [[M.finzinho - 0.2, M.pegou]];
const OURO: [number, number][] = [[M.pegou, F16.e]];
const FLASHES = [M.final, M.gol1, M.gol2, M.gol3, M.pegou];
const PUNCHES = [M.gol3, M.pegou, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [F1.e, 'smile'], [F3.s, 'laugh'], [F3.s + 1, 'talk'], [M.flamengo, 'wink'], [F4.s, 'smile'], [F5.s, 'talk'], [M.zinho, 'squint'], [F6.s, 'smile'], [F7.s, 'wink'], [F7.s + 1, 'talk'], [F8.s, 'talk'], [F9.s, 'smile'], [F10.s, 'delight'], [F11.s, 'laugh'], [F12.s, 'talk'], [M.finzinho, 'squint'], [F13.s, 'smile'], [F14.s, 'squint'], [M.pegou, 'delight'], [F15.s, 'laugh'], [F16.s, 'delight'], [M.vinho, 'laugh'], [F17.s, 'smile'], [F18.s, 'laugh'], [F18.s + 1, 'talk'], [F19.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.0, 'pointUp'], [F1.e, 'down'], [M.tite - 0.2, 'thumbsUp'], [M.flamengo - 0.2, 'pointUp'], [F3.e, 'down'], [M.ronaldinho - 0.2, 'pointSide'], [F5.e, 'down'], [M.pressao, 'wag'], [F7.e, 'down'], [M.homenagem - 0.2, 'pointUp'], [F8.e, 'down'], [M.gol1, 'pointUp'], [F10.e, 'thumbsUp'], [F11.e, 'down'], [M.penalti - 0.2, 'pointSide'], [F12.e, 'down'], [M.pegou, 'thumbsUp'], [F14.e + 0.3, 'down'], [M.campeao, 'thumbsUp'], [F16.e, 'down'], [M.comenta, 'pointDown'], [F18.e, 'down'], [F19.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.final - 0.2, 'shock'], [F2.s, 'shock'], [F2.e, 'pout'], [F4.s, 'smug'], [F5.s, 'smug'], [F6.s, 'smile'], [F7.s, 'smile'], [F9.s, 'shock'], [M.gol1, 'shock'], [F11.s, 'pout'], [F12.s, 'smile'], [M.penalti, 'smug'], [F13.s, 'smug'], [M.pegou, 'shock'], [F15.s, 'shock'], [F16.s, 'pout'], [F17.s, 'pout'], [F17.s + 2.5, 'smug'], [F18.s, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'shrug'], [F2.e, 'hips'], [F3.e, 'down'], [F4.s, 'present'], [F4.e, 'down'], [F6.s, 'shrug'], [F6.e, 'down'], [F9.s, 'hips'], [F9.e, 'down'], [M.gol3, 'cross'], [F11.e, 'down'], [M.penalti, 'cheer'], [F12.e, 'down'], [F13.s, 'present'], [F13.e, 'down'], [F15.s, 'shrug'], [F15.e, 'down'], [F17.s, 'cross'], [F17.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['aplauso', 0.0, 0.14], ['apito', 0.15, 0.18], ['boom', M.final, 0.25], ['toin', F2.s + 0.1, 0.2],
  ...[0.3, 0.9, 1.5].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['whoosh', F3.s, 0.18], ['pop', M.tite, 0.22], ['ding', M.flamengo, 0.22], ['erro', M.nunca, 0.16],
  ['whoosh', F5.s, 0.18], ['pop', M.ronaldinho, 0.22], ['pop', M.zinho, 0.22],
  ['whoosh', F7.s, 0.18], ['riser', M.pressao - 0.6, 0.14], ['pop', M.juventude, 0.22], ['aplauso', M.torcida, 0.15],
  ['whoosh', F8.s, 0.18], ['apito', M.primeiro + 0.4, 0.16], ['ding', M.homenagem, 0.22],
  ['boing', F9.s, 0.18],
  ['whoosh', F10.s - 0.1, 0.18], ...[M.gol1, M.gol2, M.gol3].flatMap((g): [string, number, number][] => [['boom', g, 0.22], ['aplauso', g, 0.2]]),
  ['erro', F11.s, 0.2],
  ['whoosh', F12.s, 0.18], ['tictac', M.olimpico, 0.12], ['apito', M.penalti, 0.3],
  ['riser', M.ajeita, 0.16], ['passo', M.corre, 0.3], ['passo', M.corre + 0.3, 0.3], ['passo', M.corre + 0.55, 0.3], ['toin', M.bate, 0.25],
  ['boom', M.pegou, 0.3], ['aplauso', M.pegou, 0.32],
  ['whoosh', F16.s, 0.18], ['ding', M.campeao, 0.26], ['plim', M.vinho, 0.24],
  ['pop', M.comenta, 0.24],
  ['patinhas', F19.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video19B: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? (card.a < 0 ? 1 : clamp((t - card.a) / 0.35)) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.35, 50) + jump(t, M.pegou, 0.35, 80) + jump(t, SELO, 0.4, 70);
  const lHop = jump(t, M.gol3, 0.3, 34) + jump(t, M.pegou, 0.3, 30) + jump(t, M.vinho, 0.3, 26);
  const CX = 990, SELO_X = 690;
  const S_GO = F19.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : jump(t, M.gol3 + 0.1, 0.4, 50) + jump(t, M.pegou + 0.1, 0.4, 50);
  const tilt = t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  const fl = Math.max(0, ...FLASHES.map((f) => flash(t, f, 0.45)));
  return (
    <AbsoluteFill style={{ backgroundColor: '#070B1E' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <EstadioWorld t={t} cores={CORES_CAXIAS} noite={1} bandeiras={[[GRENA, '#FFFFFF', GRENA], [AZUL_CX, '#FFFFFF', GRENA]]} />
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
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /></g>
            )}
          </g>
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      {TENSAO.map(([a, b], i) => <Clima key={'t' + i} t={t} a={a} b={b} blend="normal" max={0.55} cor="radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 30%, rgba(90,0,15,.85) 100%)" />)}
      {OURO.map(([a, b], i) => <Clima key={'o' + i} t={t} a={a} b={b} cor="radial-gradient(circle at 50% 45%, rgba(255,200,80,.6), rgba(160,30,50,.45))" />)}
      {fl > 0 && <AbsoluteFill style={{ backgroundColor: '#fff', opacity: fl }} />}
      <HUD num="#019" cat="FUTEBOL GAÚCHO" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F2.e + 0.1 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 265, textAlign: 'center', opacity: clamp((F2.e + 0.1 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 14, padding: '5px 18px', fontFamily: FONT, fontWeight: 900, fontSize: 30, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.04, color: '#fff', WebkitTextStroke: '12px #2A1A0A', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${t < M.final - 0.1 ? 1 : 1 + 0.12 * pop(t, M.final - 0.1, 0.2) - 0.12})` }}>
            O TITE METEU 3 A 0<br />NO GRÊMIO DO RONALDINHO…
            <div style={{ color: MUST, fontSize: 86, opacity: t < M.final - 0.15 ? 0 : 1, transform: `scale(${pop(t, M.final - 0.15, 0.25)})` }}>NUMA FINAL?!</div>
          </div>
        </div>
      )}
      <Tags t={t} list={TAGS} hidden={t > F18.s - 0.1} />
      {t > F19.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F19.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>TU APROVA, CUSCO?</div>
        </div>
      )}
      {t >= F18.s && t < F19.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, F18.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${GRENA}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 50 }}>TORCEDOR DO CAXIAS?</div>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA "GRENÁ"</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#019" tema="CAXIAS" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={t > SELO - 0.2} />
      {t > DURATION_19B - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_19B - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v19b_voz.mp3')} />
      <Audio src={staticFile('audio/v19b_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
