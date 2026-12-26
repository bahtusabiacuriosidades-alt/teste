import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { CORES_GRENAL, AZUL_GR, PRETO, BRANCO, VERMELHO, StageDuelo, PlacarGeral } from './scenes/GreNal22';
import { Cam, Shot } from './camera';
import { HUD, Captions, SeloCusco } from './ui/Overlays';
import rms22 from './data/v22/rms.json';
import words22 from './data/v22/words.json';
import falas22 from './data/v22/falas.json';

/* #022 (curto, vertical) — Quarta do futebol: Grêmio ou Inter, quem é melhor? (pedido do usuário, 16/12/2026,
   no lugar do #019 Caxias). Abertura do usuário: "um dos dois é melhor que o outro". Duelo de títulos competição
   por competição, placar geral que vira (2 × 2 no fim) e a briga fica pros comentários. Provocação só na tela
   (cards "CHORA, COLORADO" / "CHORA, GREMISTA"), sem o canal escolher lado (decisão do usuário).
   Piá gremista (esquerda), Guria colorada só neste vídeo (direita), Lauro de juiz no meio. Cusco não sabe pra quem latir.
   Clubes só por nome e cores. Rebaixamento do Inter fora do vídeo. Selo do Cusco só no final (fala 15). */
export const DURATION_22 = 87.3;
const rms = makeVoice(rms22 as number[]);
const FALAS = falas22 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words22 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

/* 16/12 (pedido do usuário): o Mundial foi pro fim, pra Guria só dizer "empatou" no final. Os nomes F6…F12 seguem o
   sentido de antes (F6/F7 = Mundial, F8/F9 = Brasileirão…); ORDEM diz qual fala do áudio cada um é agora. */
const ORDEM = [1, 2, 3, 4, 5, 11, 12, 6, 7, 8, 9, 10, 13, 14, 15];
const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15] = ORDEM.map((n) => Fa(n));
export const SELO_22 = F15.e + 0.35;
// popup de seguir nos primeiros 10 s e no final
export const POPUPS_22 = [F2.s + 0.5, F14.s + 0.5];
const SELO = SELO_22;
const M = {
  melhor: W('melhor', 0), prova: W('prova', 0),
  lib: W('Libertadores', F4.s), libG: W('três', F4.s), libI: W('duas', F4.s),
  mun: W('Mundial', F6.s), munG: W('Hamburgo', F6.s), munI: W('Barcelona', F6.s),
  bra: W('Brasileirão', F8.s), braI: W('três', F8.s), invicto: W('perder', F8.s), braG: W('dois', F8.s + 5),
  copa: W('Copa', F10.s), copaG: W('cinco', F10.s), copaI: W('uma', F10.s),
  nada: W('nada', F12.s), gau: W('Gauchão', F12.s), gauI: W('46', F12.s), gauG: W('44', F12.s),
  comenta: W('Comenta', F14.s),
};
/* placar geral (rodadas ganhas): Libertadores G · Mundial empate · Brasileirão I · Copa do Brasil G · Gauchão I */
const V_LIB = M.libI + 0.9, V_MUN = M.munI + 0.7, V_BRA = M.braG + 0.9, V_COPA = M.copaI + 0.6, V_GAU = M.gauG + 0.5;
const placarG = (t: number) => (t >= V_COPA ? 2 : t >= V_LIB ? 1 : 0);
const placarI = (t: number) => (t >= V_GAU ? 2 : t >= V_BRA ? 1 : 0);

const GROUND = 1868;
const PX = 190, GX = 890, CX = 700;
const LS = 0.38, PS = 0.4, GS = 0.4;
/* o Lauro entra pelo meio do gramado, como juiz */
const LX = (t: number) => kf(t, [[0, -160], [2.3, 470]]);
const lauroWalk = (t: number) => (t < 2.3 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.lib - 0.3, b: F5.s + 0.15, draw: (t) => <StageDuelo t={t} a={M.lib - 0.3} titulo="🏆 LIBERTADORES" g={3} i={2} gAnos="83 · 95 · 2017" iAnos="2006 · 2010" gT={M.libG} iT={M.libI} vence="G" vT={V_LIB} fonte="fontes: Goal · DCI · site oficial do Grêmio" /> },
  { a: M.mun - 0.3, b: F7.s + 0.15, draw: (t) => <StageDuelo t={t} a={M.mun - 0.3} titulo="🌎 MUNDIAL DE CLUBES" g={1} i={1} gAnos="1983 · HAMBURGO" iAnos="2006 · BARCELONA" gT={M.munG - 0.4} iT={M.munI - 0.4} vence="E" vT={V_MUN} fonte="fontes: Goal · DCI" /> },
  { a: M.bra - 0.3, b: F9.s + 0.15, draw: (t) => <StageDuelo t={t} a={M.bra - 0.3} titulo="🇧🇷 BRASILEIRÃO" g={2} i={3} gAnos="81 · 96" iAnos="75 · 76 · 79" gT={M.braG} iT={M.braI} vence="I" vT={V_BRA} extra="1979: CAMPEÃO INVICTO 😮" extraT={M.invicto} fonte="fontes: Goal · DCI" /> },
  { a: M.copa - 0.3, b: F11.s + 0.15, draw: (t) => <StageDuelo t={t} a={M.copa - 0.3} titulo="🏆 COPA DO BRASIL" g={5} i={1} gAnos="89 · 94 · 97 · 2001 · 2016" iAnos="1992" gT={M.copaG} iT={M.copaI} vence="G" vT={V_COPA} fonte="fontes: Goal · DCI" /> },
  { a: M.gau - 0.3, b: F12.e + 0.3, draw: (t) => <StageDuelo t={t} a={M.gau - 0.3} titulo="🏆 GAUCHÃO" g={44} i={46} gAnos="títulos" iAnos="títulos · o maior campeão" gT={M.gauG} iT={M.gauI} vence="I" vT={V_GAU} tacas={false} fonte="contagem após o Gauchão 2026 · fontes: Band · Flashscore" /> },
];

/* provocações na tela (o canal não escolhe lado: cada torcida leva a sua) */
type Tag = { a: number; b: number; txt: string; cor: string; x: number; rot: number };
const TAGS: Tag[] = [
  { a: F5.s, b: F5.e + 0.4, txt: 'TOMA, COLORADO! 😜', cor: AZUL_GR, x: 60, rot: -5 },
  { a: F7.s, b: F7.e + 0.4, txt: 'EMPATOU! 😏', cor: VERMELHO, x: -1, rot: 4 },
  { a: F9.s, b: F9.e + 0.4, txt: 'CHORA, GREMISTA! 😭', cor: VERMELHO, x: -1, rot: 5 },
  { a: F11.s, b: F11.e + 0.4, txt: 'CHORA, COLORADO! 😭', cor: AZUL_GR, x: 60, rot: -5 },
  { a: M.nada - 0.3, b: M.gau - 0.35, txt: 'ACABOU NADA! 🔥', cor: MUST, x: 270, rot: -3 },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 860, z: 1.02, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 1100, z: 1, ease });
const PIA = (at: number, ease?: number, z = 1.35): Shot => ({ at, x: 330, y: 1520, z, ease });
const GUR = (at: number, ease?: number, z = 1.35): Shot => ({ at, x: 760, y: 1520, z, ease });
const LAU = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 520, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 540, y: 1000, z: 1.02 },
  PIA(F2.s - 0.1, 0.3),
  GUR(F3.s - 0.1, 0.3),
  LAU(F4.s, 0.4, 1.2),
  CARD(M.lib - 0.3, 0.4),
  PIA(F5.s, 0.25, 1.45),
  CARD(M.mun - 0.3, 0.4),
  GUR(F7.s, 0.25, 1.45),
  CARD(M.bra - 0.3, 0.4),
  GUR(F9.s, 0.25, 1.5),
  CARD(M.copa - 0.3, 0.4),
  PIA(F11.s, 0.25, 1.5),
  LAU(F12.s, 0.3, 1.35),
  CARD(M.gau - 0.3, 0.4),
  WIDE(F13.s, 0.5),
  LAU(F14.s, 0.5, 1.15),
  WIDE(M.comenta, 0.5),
  { at: F15.s, x: 640, y: 1500, z: 1.2, ease: 0.4 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.melhor, V_LIB, V_BRA, V_COPA, M.nada, V_GAU, SELO];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'delight'], [M.melhor, 'squint'], [F1.e, 'smile'], [F2.s, 'smile'], [F4.s, 'laugh'], [F4.s + 1.2, 'talk'], [F5.s, 'smile'], [F6.s, 'talk'], [F7.s, 'smile'], [F8.s, 'talk'], [M.invicto, 'delight'], [F8.e, 'smile'], [F10.s, 'squint'], [F10.e, 'smile'], [F11.s, 'wink'], [F12.s, 'laugh'], [F12.s + 1.2, 'talk'], [F13.s, 'squint'], [F14.s, 'laugh'], [F14.s + 1, 'talk'], [F15.s, 'delight'], [SELO, 'laugh']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [2.3, 'pointUp'], [F1.e, 'down'], [F4.s, 'wag'], [M.lib - 0.3, 'pointUp'], [F4.e, 'down'], [M.mun - 0.2, 'pointSide'], [F6.e, 'down'], [M.bra - 0.2, 'pointUp'], [F8.e, 'down'], [M.copa - 0.2, 'pointSide'], [F10.e, 'down'], [F12.s, 'wag'], [M.gau - 0.2, 'pointUp'], [F12.e, 'down'], [M.comenta, 'pointDown'], [F14.e, 'down'], [F15.s, 'pointSide'], [SELO + 0.6, 'thumbsUp']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
/* Piá (gremista) */
const PEXPR: [number, PiaExpr][] = ([[0, 'smile'], [M.melhor, 'smug'], [F2.s, 'smug'], [F3.s, 'pout'], [F4.s, 'smile'], [V_LIB, 'laugh'], [F5.e, 'smug'], [V_MUN, 'pout'], [F8.s, 'smile'], [V_BRA, 'pout'], [F10.s, 'smile'], [V_COPA, 'laugh'], [F11.e, 'smug'], [M.nada, 'shock'], [V_GAU, 'pout'], [F13.s, 'talk'], [F13.e, 'smile'], [SELO, 'laugh']] as [number, PiaExpr][]).sort((a, b) => a[0] - b[0]);
const PARMS: [number, PiaArms][] = ([[0, 'down'], [F2.s, 'hips'], [F2.e, 'down'], [F3.s, 'cross'], [F3.e, 'down'], [V_LIB, 'cheer'], [F5.e, 'down'], [V_BRA, 'cross'], [F9.e, 'down'], [V_COPA, 'cheer'], [F11.e, 'down'], [V_GAU, 'cross'], [F13.s, 'shrug'], [F13.e, 'down'], [SELO, 'cheer']] as [number, PiaArms][]).sort((a, b) => a[0] - b[0]);
/* Guria (colorada) */
const GEXPR: [number, GuriaExpr][] = ([[0, 'smile'], [M.melhor, 'smug'], [F2.s, 'pout'], [F3.s, 'smug'], [F3.e, 'smile'], [V_LIB, 'pout'], [V_MUN, 'laugh'], [F7.e, 'smug'], [V_BRA, 'laugh'], [F9.e, 'smug'], [V_COPA, 'pout'], [M.nada, 'smug'], [V_GAU, 'laugh'], [F13.s, 'smile'], [SELO, 'laugh']] as [number, GuriaExpr][]).sort((a, b) => a[0] - b[0]);
const GARMS: [number, GuriaArms][] = ([[0, 'down'], [F2.s, 'cross'], [F2.e, 'down'], [F3.s, 'hips'], [F3.e, 'down'], [V_LIB, 'cross'], [F5.e, 'down'], [V_MUN, 'present'], [F7.e, 'down'], [V_BRA, 'cheer'], [F9.e, 'down'], [V_COPA, 'cross'], [F11.e, 'down'], [V_GAU, 'cheer'], [F12.e + 0.4, 'hips'], [F13.e, 'down'], [SELO, 'cheer']] as [number, GuriaArms][]).sort((a, b) => a[0] - b[0]);

const SFX: [string, number, number][] = [
  ['aplauso', 0.0, 0.14], ['apito', 0.15, 0.18], ['boom', M.melhor, 0.22], ['riser', M.prova - 1.0, 0.12],
  ...[0.3, 0.9, 1.5, 2.0].map((p): [string, number, number] => ['passo', p, 0.16]),
  ['toin', F2.s + 0.1, 0.18], ['buzina', F3.s + 0.1, 0.14],
  ['whoosh', M.lib - 0.3, 0.18], ['pop', M.libG, 0.22], ['pop', M.libI, 0.22], ['aplauso', V_LIB, 0.24], ['ding', V_LIB, 0.24], ['scratch', F5.e, 0.14],
  ['whoosh', M.mun - 0.3, 0.18], ['pop', M.munG - 0.4, 0.22], ['pop', M.munI - 0.4, 0.22], ['plim', V_MUN, 0.24],
  ['whoosh', M.bra - 0.3, 0.18], ['pop', M.braI, 0.22], ['ding', M.invicto, 0.22], ['pop', M.braG, 0.22], ['aplauso', V_BRA, 0.24], ['erro', V_BRA + 0.2, 0.16],
  ['whoosh', M.copa - 0.3, 0.18], ['pop', M.copaG, 0.22], ['pop', M.copaI, 0.22], ['aplauso', V_COPA, 0.24], ['erro', V_COPA + 0.2, 0.16],
  ['apito', M.nada - 0.2, 0.2], ['whoosh', M.gau - 0.3, 0.18], ['tictac', M.gauI - 0.3, 0.12], ['boom', V_GAU, 0.24], ['aplauso', V_GAU, 0.26],
  ['riser', F13.s, 0.12], ['pop', M.comenta, 0.24],
  ['patinhas', F15.s + 0.1, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5],
];

export const Video22: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, F2.s, 0.35, 40) + jump(t, V_LIB, 0.35, 70) + jump(t, F5.s + 0.6, 0.35, 50) + jump(t, V_COPA, 0.35, 70) + jump(t, F11.s + 0.7, 0.35, 50) + jump(t, SELO, 0.4, 60);
  const gHop = jump(t, F3.s, 0.35, 40) + jump(t, V_MUN, 0.35, 50) + jump(t, V_BRA, 0.35, 70) + jump(t, F9.s + 0.7, 0.35, 50) + jump(t, V_GAU, 0.35, 80) + jump(t, SELO, 0.4, 60);
  const lHop = jump(t, M.nada, 0.3, 30);
  /* Cusco: sentado entre o Lauro e a Guria, vira a cabeça pra quem comemora (não sabe pra quem latir); no fim corre, late e o selo carimba */
  const SELO_X = 640;
  const S_GO = F15.s, S_STOP = S_GO + 0.7;
  const cRun = t > S_GO && t < S_STOP;
  const cX = t <= S_GO ? CX : kf(t, [[S_GO, CX], [S_STOP, SELO_X]]);
  const olha = quem(t) === 'P' ? -1 : 1; // -1 = olha pro Piá (esquerda)
  const confuso = t > V_MUN && t < F13.e;
  const cHop = Math.abs(t - SELO) < 0.4 ? Math.abs(Math.sin(t * 22)) * 10 : 0;
  const tilt = confuso ? Math.sin(t * 7) * 22 : t >= S_STOP ? -18 : Math.sin(t * 1.5) * 6;
  const tag = TAGS.find((g) => t >= g.a && t <= g.b);
  const gp = placarG(t), ip = placarI(t);
  const showPlacar = t >= M.lib - 0.3 && t < F14.s;
  return (
    <AbsoluteFill style={{ backgroundColor: '#2B2A5C' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <EstadioWorld t={t} cores={CORES_GRENAL} noite={0} bandeiras={[[AZUL_GR, PRETO, BRANCO], [VERMELHO, BRANCO, VERMELHO]]} />
          <g transform={`translate(${PX},${GROUND}) scale(${PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={quem(t) === 'G' ? 1 : 0.5} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${LX(t)},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS}
              gaze={quem(t) === 'P' ? 1 : 0.5} tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform="scale(-0.42,0.42)"><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform={`scale(${0.42 * (t > S_GO ? 1 : olha)},0.42)`}><CuscoSit t={t} chew={false} tiltHead={tilt} paw={0} /></g>
            )}
          </g>
          {confuso && t < SELO && (
            <g transform={`translate(${cX + 10},${GROUND - 240}) scale(${pop(t, V_MUN, 0.3)})`}>
              <ellipse rx={56} ry={42} fill="#fff" stroke="#1E1B18" strokeWidth={4} />
              <text x={0} y={16} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill="#1E1B18">?!</text>
            </g>
          )}
          {card && <g transform={`translate(540,${840 + (1 - cIn) * 50}) scale(${0.86 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#022" cat="⚽ FUTEBOL GAÚCHO" />
      {/* gancho escrito desde o 1º quadro */}
      {t < F3.e + 0.2 && (
        <div style={{ position: 'absolute', left: 30, right: 30, top: 300, textAlign: 'center', opacity: clamp((F3.e + 0.2 - t) / 0.25) }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 18, padding: '6px 20px', fontFamily: FONT, fontWeight: 900, fontSize: 34, transform: 'rotate(-2deg)' }}>BAH, TU SABIA?</div>
          <div style={{ marginTop: 14, fontFamily: FONT, fontWeight: 900, fontSize: 96, lineHeight: 1.0, WebkitTextStroke: '14px #1A1010', paintOrder: 'stroke fill', transform: 'rotate(-2deg)' }}>
            <span style={{ color: '#4FA8F5' }}>GRÊMIO</span> <span style={{ color: '#fff', fontSize: 70 }}>×</span> <span style={{ color: '#FF5A52' }}>INTER</span>
          </div>
          <div style={{ marginTop: 10, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.05, color: '#fff', WebkitTextStroke: '12px #1A1010', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${t < M.melhor - 0.1 ? 1 : 1 + 0.12 * pop(t, M.melhor - 0.1, 0.2) - 0.12})` }}>
            UM É MELHOR<br />QUE O OUTRO 😏
          </div>
          <div style={{ marginTop: 16, display: 'inline-block', background: VERMELHO, color: '#fff', borderRadius: 16, padding: '8px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 46, border: '4px solid #fff', opacity: t < M.prova - 0.15 ? 0 : 1, transform: `rotate(3deg) scale(${pop(t, M.prova - 0.15, 0.25)})` }}>E HOJE TEM PROVA! 🔥</div>
        </div>
      )}
      {/* placar geral, fixo no alto */}
      {showPlacar && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', transform: `scale(${pop(t, M.lib - 0.3, 0.3)})`, opacity: clamp((F14.s - t) / 0.3) }}>
          <PlacarGeral t={t} g={gp} i={ip} gMudou={V_COPA > t ? V_LIB : V_COPA} iMudou={V_GAU > t ? V_BRA : V_GAU} brilho={t > V_GAU ? 1 : 0} />
        </div>
      )}
      {t > F7.s && t < F14.s && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 420, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `rotate(-3deg) scale(${pop(t, F7.s, 0.3)})`, background: MUST, color: '#1E1B18', borderRadius: 20, padding: '8px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 50, border: '4px solid #fff' }}>EMPATOU?! 🤯</div>
        </div>
      )}
      {/* provocações */}
      {tag && (
        <div style={{ position: 'absolute', ...(tag.x < 0 ? { right: 50 } : { left: tag.x }), top: 1240, transform: `rotate(${tag.rot}deg) scale(${pop(t, tag.a, 0.3)})`, opacity: clamp((tag.b - t) / 0.25) }}>
          <div style={{ background: tag.cor, color: tag.cor === MUST ? '#1E1B18' : '#fff', borderRadius: 22, padding: '12px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 52, border: '5px solid #fff', boxShadow: '0 8px 20px rgba(0,0,0,.4)', whiteSpace: 'nowrap' }}>{tag.txt}</div>
        </div>
      )}
      {/* chamada de comentário */}
      {t >= F14.s && t < F15.s && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 340, textAlign: 'center', transform: `scale(${pop(t, F14.s, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.92)', borderRadius: 34, padding: '24px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 46 }}>QUEM É MELHOR?</div>
            <div style={{ fontSize: 64, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 56, marginTop: 6 }}><span style={{ color: '#4FA8F5' }}>💙 GRÊMIO</span> <span style={{ fontSize: 40 }}>ou</span> <span style={{ color: '#FF5A52' }}>INTER ❤️</span></div>
          </div>
        </div>
      )}
      {t > F15.s && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, F15.s)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#022" tema="GRE-NAL" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      {t > DURATION_22 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_22 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v22_voz.mp3')} />
      <Audio src={staticFile('audio/v22_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
