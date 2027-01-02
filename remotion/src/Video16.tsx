import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Pia, PiaDefs, PiaExpr, PiaArms } from './chars/Pia';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { PatioWorld, StageButia, StageCapaGaita, StagePeleia, StageDeitar, StageBrasa, Contador } from './scenes/Expressoes';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario } from './ui/Overlays';
import rms16 from './data/v16/rms.json';
import words16 from './data/v16/words.json';
import falas16 from './data/v16/falas.json';

/* #016 (curto, vertical) — Segunda da curiosidade: Tu fala gaúcho mesmo? 5 expressões (parte 1).
   Lauro, Piá, Guria e o Cusco num pátio de galpão de manhã. Cada expressão: quadro ao pé da letra → vira o sentido de verdade. */
export const DURATION_16 = 71.95;
const rms = makeVoice(rms16 as number[]);
const FALAS = falas16 as { n: number; quem: string; s: number; e: number }[];
const Fa = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkP = (t: number) => (quem(t) === 'P' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words16 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

/* selo do Cusco só no final, depois do pedido de comentário (pedido do usuário, 11/12/2026): a fala do Cusco (F11) é a última do áudio */
/* 14/12: fala nova FM (Lauro: "E manda esse vídeo pra aquele teu amigo que acha que fala gauchês!") antes do selo; o selo (F11) virou a fala 19 */
const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F12, F13, F14, F15, F16, F17, F18, FM, F11] = Array.from({ length: 19 }, (_, i) => Fa(i + 1));
// CTA de seguir só no final (pedido do usuário, 10/12/2026)
// popup de seguir nos primeiros 10 s e no final (pedido do usuário, 11/12/2026)
export const POPUPS_16 = [F2.s + 0.5, F18.s + 0.5];
const SELO = F11.e + 0.35;
const LATE = F10.e - 0.2; // o Cusco late (sem selo) e o Piá pergunta se ele fala inglês
const M = {
  cinco: W('Cinco', F3.s), caiu: W('caiu', F4.s), querB: W('Quer', F5.s), capa: W('capa', F7.s), traducao: W('Tradução', F8.s),
  perdendo: W('perdendo', F9.s), mas: W('mas', F10.s), peleia: W('peleia', F10.s), cusco: W('Cusco', F11.s), ingles: W('inglês', F12.s),
  vai: W('vai', F13.s), deitar: W('deitar', F13.s), dormir: W('dormir', F14.s), querD: W('Quer', F14.s), voto: W('voto', F15.s),
  brasa: W('brasa', F16.s), gaucho: W('gaúcho', F17.s), qual: W('qual', F18.s),
};
const VIR = [M.querB, M.traducao, M.peleia - 0.1, M.querD, M.brasa - 0.1];
const GLOSS_HITS = glossHits(WORDS, ['bah']);

const GROUND = 1868;
const PX = 690, GX = 950, CX = 830;
const LS = 0.38, PS = 0.38, GS = 0.4;
/* o Lauro chega caminhando pelo pátio */
const LX = (t: number) => kf(t, [[0, -160], [2.4, 230]]);
const lauroWalk = (t: number) => (t < 2.4 ? 1 : 0);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: F4.s - 0.25, b: F5.e + 0.1, draw: (t) => <StageButia t={t} a={F4.s - 0.25} caiT={M.caiu} virT={VIR[0]} /> },
  { a: F7.s - 0.1, b: F8.e + 0.2, draw: (t) => <StageCapaGaita t={t} a={F7.s - 0.1} entraT={M.capa - 0.3} virT={VIR[1]} /> },
  { a: F9.s - 0.1, b: F10.e + 0.15, draw: (t) => <StagePeleia t={t} a={F9.s - 0.1} pulaT={M.mas} virT={VIR[2]} /> },
  { a: M.vai - 0.3, b: F14.e + 0.2, draw: (t) => <StageDeitar t={t} a={M.vai - 0.3} deitaT={M.deitar} virT={VIR[3]} /> },
  { a: F15.s - 0.1, b: F16.e + 0.25, draw: (t) => <StageBrasa t={t} a={F15.s - 0.1} puxaT={F15.s + 0.6} virT={VIR[4]} /> },
];

/* ---------- câmera ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 560, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 980, z: 1, ease });
const KIDS = (at: number, ease?: number, z = 1.3): Shot => ({ at, x: 820, y: 1540, z, ease });
const LAU = (at: number, ease?: number, z = 1.32): Shot => ({ at, x: 320, y: 1460, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 380, y: 1300, z: 1.12 },
  { at: F2.s - 0.1, x: 690, y: 1480, z: 1.55, ease: 0.35 }, // Piá olhando pra câmera
  WIDE(F3.s, 0.5),
  CARD(F4.s - 0.4, 0.5),
  KIDS(F6.s - 0.05, 0.3, 1.45),
  CARD(F7.s - 0.2, 0.4),
  CARD(F9.s - 0.2, 0.4),
  LAU(F11.s, 0.4),
  { at: M.cusco - 0.1, x: 560, y: 1480, z: 1.32, ease: 0.6 },
  KIDS(F12.s, 0.4, 1.36),
  CARD(M.vai - 0.4, 0.4),
  CARD(F15.s - 0.2, 0.4),
  WIDE(F17.s, 0.6),
  { at: F18.s, x: 540, y: 1100, z: 1.06, ease: 0.6 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.caiu + 0.3, M.mas, SELO, M.deitar + 0.4];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = ([[0, 'talk'], [F1.e, 'smile'], [F3.s, 'talk'], [F4.s, 'shock'], [F4.e, 'smile'], [F5.s, 'laugh'], [F7.s, 'sad'], [F7.e, 'squint'], [F8.s, 'laugh'], [F9.s, 'smile'], [F11.s, 'delight'], [SELO, 'laugh'], [F12.s, 'squint'], [F13.s, 'laugh'], [F13.e, 'smile'], [F15.s, 'squint'], [F16.s, 'laugh'], [F17.s, 'laugh'], [F18.s, 'talk'], [F18.e, 'wink'], [FM.s, 'laugh'], [FM.s + 0.5, 'talk'], [FM.e, 'wink']] as [number, Expr][]).sort((a, b) => a[0] - b[0]);
const LARM: [number, ArmPose][] = ([[0, 'wave'], [F1.e, 'down'], [M.cinco - 0.2, 'pointUp'], [F3.e, 'down'], [F4.s, 'pointDown'], [F4.e, 'down'], [F7.s, 'down'], [F11.s, 'pointDown'], [SELO + 0.6, 'down'], [F13.s, 'wag'], [F13.e, 'down'], [F17.s, 'thumbsUp'], [F17.e, 'down'], [M.qual, 'pointSide'], [F18.e, 'thumbsUp'], [FM.s, 'pointSide'], [FM.e, 'down']] as [number, ArmPose][]).sort((a, b) => a[0] - b[0]);
const PEXPR: [number, PiaExpr][] = [[0, 'smile'], [F2.s, 'smug'], [F2.e, 'smile'], [F5.s, 'smile'], [M.querB + 1.2, 'shock'], [F6.s, 'pout'], [F7.s, 'smile'], [F8.s, 'laugh'], [F8.e, 'smile'], [F9.s, 'pout'], [M.mas, 'talk'], [F10.e, 'smug'], [F12.s, 'talk'], [F12.e, 'smile'], [F13.s, 'shock'], [F14.s, 'pout'], [F15.s, 'shock'], [F16.s, 'smug'], [F17.s, 'laugh'], [F18.e, 'laugh']];
const PARMS: [number, PiaArms][] = [[0, 'down'], [F2.s, 'present'], [F2.e, 'down'], [F6.s, 'cross'], [F7.s, 'down'], [M.mas, 'cheer'], [F10.e + 0.4, 'down'], [F12.s, 'present'], [F12.e, 'down'], [F16.s, 'cross'], [F16.e, 'down'], [F18.e, 'cheer']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [F5.s, 'laugh'], [F5.e, 'smile'], [F12.s, 'smug'], [F14.s, 'laugh'], [F14.e, 'smile'], [F15.s, 'smug'], [F16.s, 'pout'], [F17.s, 'laugh'], [F18.e, 'laugh']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F5.s, 'present'], [F5.e, 'down'], [F14.s, 'count'], [F14.e, 'down'], [F15.s, 'hips'], [F15.e, 'down'], [F18.e, 'cheer']];

const SFX: [string, number, number][] = [
  ...[0.2, 0.75, 1.3, 1.85].map((p): [string, number, number] => ['passo', p, 0.18]),
  ['whoosh', F4.s - 0.25, 0.15], ...[0, 0.12, 0.24, 0.36, 0.5, 0.6].map((d): [string, number, number] => ['pop', M.caiu + d + 0.3, 0.2]),
  ['plim', VIR[0], 0.22], ['boing', F6.s, 0.18],
  ['whoosh', F7.s - 0.1, 0.15], ['toin', M.capa - 0.2, 0.2], ['plim', VIR[1], 0.22],
  ['whoosh', F9.s - 0.1, 0.15], ['latido_cusco2', M.mas + 0.05, 0.35], ['scratch', M.mas + 0.3, 0.15], ['plim', VIR[2], 0.22],
  ['latido_cusco2', LATE, 0.4], ['patinhas', M.cusco, 0.3], ['latido_cusco2', SELO - 0.2, 0.45], ['carimbo', SELO, 0.5], ['patinhas', SELO + 1.3, 0.25],
  ['toin', M.ingles, 0.18],
  ['whoosh', M.vai - 0.3, 0.15], ['boing', M.deitar + 0.3, 0.25], ['plim', VIR[3], 0.22],
  ['whoosh', F15.s - 0.1, 0.15], ['fogo', F15.s + 0.6, 0.25], ['whoosh', F15.s + 0.9, 0.2], ['plim', VIR[4], 0.22],
  ['ding', F17.s + 0.2, 0.3], ['pop', M.qual, 0.22], ['aplauso', F18.e - 0.3, 0.12], ['whoosh', FM.s - 0.1, 0.2], ['pop', FM.s + 0.05, 0.25],
];

export const Video16: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const pHop = jump(t, M.mas, 0.4, 70) + jump(t, F18.e, 0.4, 90) + jump(t, F6.s, 0.3, 40);
  const gHop = jump(t, F18.e + 0.1, 0.4, 90);
  const lHop = jump(t, M.caiu, 0.35, 60);
  /* Cusco: sentado e abanando; no "inglês" inclina a cabeça; no selo corre até o meio, late e volta */
  const C_GO = M.cusco + 0.2, C_STOP = C_GO + 0.8, C_BACK = SELO + 1.2, C_HOME = C_BACK + 0.8;
  const cRun = (t > C_GO && t < C_STOP) || (t > C_BACK && t < C_HOME);
  const cX = t >= C_GO && t <= C_HOME ? kf(t, [[C_GO, CX], [C_STOP, 560], [C_BACK, 560], [C_HOME, CX]]) : CX;
  const cDir = t > C_GO && t < C_STOP ? -1 : 1;
  const cHop = Math.abs(t - SELO) < 0.4 || (t > LATE && t < LATE + 0.6) ? Math.abs(Math.sin(t * 22)) * 10 : 0;
  const ingles = t > F12.s && t < F13.s;
  const tilt = t >= C_STOP && t <= C_BACK ? -18 : ingles ? -22 + Math.sin(t * 3) * 4 : Math.sin(t * 1.5) * 6;
  const lx = LX(t);
  return (
    <AbsoluteFill style={{ backgroundColor: '#BFE1F2' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <PiaDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={0.6}>
          <PatioWorld t={t} />
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 2.5) * 3} walk={lauroWalk(t)} hop={lHop / LS} />
          </g>
          <g transform={`translate(${PX},${GROUND}) scale(${-PS},${PS})`}>
            <Pia t={t} talk={talkP(t)} expr={pick(t, PEXPR, 'smile')} arms={pick(t, PARMS, 'down')} walk={0} hop={pHop / PS}
              gaze={t > F2.s - 0.1 && t < F2.e ? 0 : quem(t) === 'L' ? 1 : 0.4} tilt={quem(t) === 'P' ? Math.sin(t * 3) * 5 : -4} />
          </g>
          <g transform={`translate(${cX},${GROUND - 10 - cHop})`}>
            {cRun ? (
              <g transform={`scale(${0.45 * cDir},0.45)`}><CuscoRun t={t} bread={false} /></g>
            ) : (
              <g transform="scale(0.45)"><CuscoSit t={t} chew={false} tiltHead={tilt} paw={ingles ? 1 : 0} /></g>
            )}
            {ingles && t > M.ingles - 0.2 && (
              <g transform={`translate(-40,-300) scale(${pop(t, M.ingles - 0.2)})`}>
                <rect x={-110} y={-60} width={220} height={84} rx={30} fill="#fff" stroke="#1E1B18" strokeWidth={5} />
                <path d="M-10,22 L10,22 L20,52 Z" fill="#fff" stroke="#1E1B18" strokeWidth={5} />
                <text x={0} y={-4} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={40} fill="#1E1B18">WOOF? 🇬🇧</text>
              </g>
            )}
          </g>
          <g transform={`translate(${GX},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={0} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={quem(t) === 'G' ? Math.sin(t * 3) * 5 : 6} />
          </g>
          {card && <g transform={`translate(560,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)}) rotate(${(1 - cIn) * -4})`} opacity={cIn}>{card.draw(t)}</g>}
        </Cam>
      </svg>
      <HUD num="#016" cat="🧉 CURIOSIDADE GAÚCHA" />
      <BigText t={t} start={0} end={2.6} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      {t > F2.s && t < F2.e + 0.2 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F2.s)}) rotate(-2deg)`, fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ display: 'inline-block', background: MUST, color: '#1E1B18', borderRadius: 30, padding: '18px 34px', fontSize: 58, lineHeight: 1.1, border: '6px solid #fff', boxShadow: '0 10px 26px rgba(0,0,0,.35)' }}>TU FALA GAÚCHO<br />MESMO? 🤔</div>
        </div>
      )}
      {t > M.cinco - 0.1 && t < F17.s + 4 && !(t > SELO - 0.3 && t < SELO + 1.8) && <Contador t={t} a={M.cinco - 0.1} marcas={[...VIR, 1e9].slice(0, 5)} />}
      {t > M.cusco - 0.1 && t < SELO - 0.1 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 330, display: 'flex', justifyContent: 'center' }}>
          <div style={{ transform: `scale(${pop(t, M.cusco - 0.1)})`, background: MUST, color: '#1E1B18', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: 44, border: '4px solid #fff' }}>🐕 TU APROVA, CUSCO?</div>
        </div>
      )}
      {t >= M.qual && t < FM.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, M.qual, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.9)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 56, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 56 }}>QUAL EXPRESSÃO</div>
            <div style={{ fontSize: 56 }}>FALTOU?</div>
            <div style={{ fontSize: 34, marginTop: 10, color: MUST }}>A MAIS PEDIDA VAI PRA PARTE 2</div>
          </div>
        </div>
      )}
      {t >= FM.s && t < F11.s && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 360, textAlign: 'center', transform: `scale(${pop(t, FM.s, 0.25)}) rotate(2deg)` }}>
          <div style={{ display: 'inline-block', background: MUST, borderRadius: 34, padding: '26px 40px', border: '6px solid #fff', fontFamily: FONT, fontWeight: 900, color: '#1E1B18', lineHeight: 1.15, boxShadow: '0 10px 26px rgba(0,0,0,.35)' }}>
            <div style={{ fontSize: 56 }}>📲 MANDA PRO TEU AMIGO</div>
            <div style={{ fontSize: 44, marginTop: 8 }}>QUE ACHA QUE FALA</div>
            <div style={{ fontSize: 64 }}>GAUCHÊS! 😂</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#016" tema="EXPRESSÕES" cy={860} />
      <Captions t={t} hidden={t < 0.05 || t > SELO} words={WORDS} y={1545} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={(t > SELO - 0.2 && t < SELO + 1.9) || t > M.qual} />
      {t > DURATION_16 - 0.6 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_16 - 0.6)) / 0.6)})` }} />}
      <Audio src={staticFile('audio/v16_voz.mp3')} />
      <Audio src={staticFile('audio/v16_musica.mp3')} volume={0.8} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
