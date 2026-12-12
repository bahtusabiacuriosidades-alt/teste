import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { GuaibaWorld } from './scenes/Inter';
import { Stage1941, MetricMuro, MetricRegua, StageCorrente, StageVersoes, MetricComportas, ChuvaSobria } from './scenes/Enchente';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco } from './ui/Overlays';
import rms10 from './data/v10/rms.json';
import words10 from './data/v10/words.json';
import falas10 from './data/v10/falas.json';

/* #010 (curto, vertical) — Porto Alegre é protegida contra enchente? E por que alagou em 2024? Com a Guria.
   Tom sóbrio a partir de 2024: sem piada, sem pulos, música baixa, céu escurece e chove. */
export const DURATION_10 = 90.0;
const rms = makeVoice(rms10 as number[]);
const FALAS = falas10 as { n: number; quem: string; s: number; e: number }[];
const F = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words10 as Word[];
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…"]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def;
  for (const [a, x] of list) if (t >= a) v = x;
  return v;
};

/* falas e marcos */
const [F1, F2, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16] = Array.from({ length: 16 }).map((_, i) => F(i + 1));
const SELO = F7.e + 0.35;
const SOB_A = F8.s, SOB_B = F15.s; // trecho sóbrio (2024)
const sober = (t: number) => t > SOB_A - 0.2 && t < SOB_B;
const M = {
  t1941: W('1941', F3.s), guaiba: W('Guaíba', F3.s), muro: W('Muro', F4.s), diques: W('diques', F4.s), comportas: W('comportas', F4.s), casas: W('casas', F4.s),
  seis: W('6', F6.s), cinco: W('5', F9.s), trinta: W('33', F9.s), corrente: W('corrente', F11.s), rompeu: W('rompeu', F11.s), vazaram: W('vazaram', F11.s),
  bombas: W('bombas', F11.s), energia: W('energia', F11.s), manut: W('manutenção', F12.s), projeto: W('projeto', F12.s), chuva: W('chuva', F12.s),
  concreto: W('concreto', F14.s), licao: W('lição', F14.s),
};

const GROUND = 1868;
const LS = 0.38, GS = 0.4;
const lauroX = (t: number) => kf(t, [[0, -170], [2.3, 280], [F16.s - 0.4, 280], [F16.s + 0.8, 340]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const guriaX = (t: number) => kf(t, [[0, 1300], [3.6, 1300], [4.6, 830], [F16.s - 0.4, 830], [F16.s + 0.8, 790]]);
const guriaWalk = (t: number) => clamp(Math.abs(guriaX(t + 0.05) - guriaX(t - 0.05)) / 12);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.t1941 - 0.3, b: F3.e + 0.15, draw: (t) => <Stage1941 t={t} a={M.t1941 - 0.3} guaibaT={M.guaiba} /> },
  { a: M.muro - 0.2, b: F4.e + 0.2, draw: (t) => <MetricMuro t={t} a={M.muro - 0.2} diquesT={M.diques} comportasT={M.comportas} bombasT={M.casas} /> },
  { a: F6.s + 0.3, b: F6.e + 0.15, draw: (t) => <MetricRegua t={t} a={F6.s + 0.3} projetoT={M.seis} modo="projeto" /> },
  { a: M.cinco - 0.2, b: F9.e + 0.2, draw: (t) => <MetricRegua t={t} a={M.cinco - 0.2} projetoT={0} modo="2024" recordeT={M.trinta + 0.2} /> },
  { a: M.corrente - 0.3, b: F11.e + 0.15, draw: (t) => <StageCorrente t={t} a={M.corrente - 0.3} rompeT={M.rompeu} vazaT={M.vazaram} bombasT={M.bombas} energiaT={M.energia} /> },
  { a: F12.s + 0.2, b: F12.e + 0.2, draw: (t) => <StageVersoes t={t} a={F12.s + 0.2} manutT={M.manut} projT={M.projeto} chuvaT={M.chuva} /> },
  { a: M.concreto - 0.6, b: M.licao - 0.2, draw: (t) => <MetricComportas t={t} a={M.concreto - 0.6} /> },
];

/* ---------- câmera: no máximo um movimento por fala ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 960, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.28): Shot => ({ at, x: 330, y: 1460, z, ease });
const GUR = (at: number, ease?: number, z = 1.34): Shot => ({ at, x: 780, y: 1560, z, ease });
const SHOTS: Shot[] = [
  { at: 0, x: 100, y: 1400, z: 1.3 },
  { at: 2.4, x: 540, y: 1300, z: 1.15, ease: 2.0 },
  GUR(F2.s, 0.4),
  CARD(M.t1941 - 0.5, 0.6),
  CARD(M.muro - 0.4, 0.5),
  GUR(F5.s, 0.35),
  CARD(F6.s + 0.1, 0.5),
  WIDE(F7.s, 0.6), // abre para o Cusco e o selo
  GUR(F8.s, 0.5, 1.28),
  CARD(M.cinco - 0.4, 0.6),
  GUR(F10.s, 0.5, 1.28),
  CARD(M.corrente - 0.5, 0.7),
  CARD(F12.s, 1.2),
  GUR(F13.s, 0.5, 1.28),
  LAU(F14.s, 0.6, 1.22),
  CARD(M.concreto - 0.8, 0.6),
  LAU(M.licao - 0.1, 0.7, 1.22),
  GUR(F15.s, 0.6, 1.28),
  WIDE(F16.s, 0.6),
  { at: F16.e - 0.3, x: 540, y: 1420, z: 1.14, ease: 0.8 },
];
const PUNCHES = [W('fica', 3), SELO]; // trecho de 2024 sem punch

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [F1.e, 'smile'], [F3.s, 'talk'], [F5.s, 'smile'], [F6.s, 'talk'], [F7.s, 'delight'], [SELO, 'laugh'], [F8.s, 'stern'], [F9.s, 'sad'], [F11.s, 'stern'], [F13.s, 'sad'], [F14.s, 'talk'], [F15.s, 'smile'], [F16.s, 'talk'], [F16.e, 'smile']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [2.6, 'down'], [F3.s + 0.4, 'pointSide'], [F3.s + 3.0, 'down'], [M.muro, 'pointSide'], [F4.e, 'down'], [M.seis - 0.3, 'pointUp'], [F6.e, 'down'], [F7.s, 'pointDown'], [SELO + 0.6, 'down'], [M.corrente, 'hold'], [F11.e, 'down'], [M.licao, 'pointUp'], [F14.e, 'down'], [F16.s, 'pointSide'], [F16.e - 0.5, 'thumbsUp']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [F2.s, 'talk'], [F2.e, 'smile'], [F3.s, 'smile'], [M.guaiba, 'shock'], [F3.e, 'smile'], [F5.s, 'talk'], [F5.e, 'smile'], [SELO, 'laugh'], [F8.s, 'talk'], [F8.e, 'sad'], [F9.s, 'shock'], [F9.e, 'sad'], [F10.s, 'sad'], [F11.s, 'sad'], [F13.s, 'talk'], [F13.e, 'sad'], [F14.s + 2, 'smile'], [F15.s, 'talk'], [F15.e, 'smile']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F2.s, 'hips'], [F2.e, 'down'], [F5.s, 'shrug'], [F5.e, 'down'], [F8.s, 'shrug'], [F8.e, 'down'], [F10.s, 'cross'], [F10.e + 1, 'down'], [F13.s, 'present'], [F13.e, 'down'], [F15.s, 'skirt'], [F15.e, 'down'], [F16.e - 0.5, 'cheer']];

const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind?: 'bad' | 'good' | 'warn' | 'info'; y?: number }> = ({ t, a, b, text, kind = 'info', y = 300 }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#C62828', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.9)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.15) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 26 ? 36 : 44, whiteSpace: 'nowrap', boxShadow: '0 10px 26px rgba(0,0,0,.35)', border: '4px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['plim', 0.0, 0.3], ['agua', 0.3, 0.12], ['boing', F2.s + 0.05, 0.2],
  ['whoosh', M.t1941 - 0.45, 0.22], ['agua', M.guaiba, 0.22], ['ding', M.guaiba + 0.3, 0.22],
  ['whoosh', M.muro - 0.35, 0.22], ['tictac', M.muro + 0.2, 0.12], ['pop', M.diques, 0.28], ['pop', M.comportas, 0.28], ['pop', M.casas, 0.28],
  ['whoosh', F6.s + 0.15, 0.22], ['riser', M.seis - 0.9, 0.15], ['acerto', M.seis, 0.3],
  ['patinhas', F7.s + 0.3, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', SELO + 1.55, 0.25],
  // 2024: sons discretos, sem graça
  ['chuva', F8.s, 0.22], ['vento', F8.s + 0.5, 0.12], ['agua', M.cinco, 0.2], ['sino', M.trinta + 0.2, 0.12],
  ['chuva', F11.s, 0.18], ['erro', M.rompeu, 0.2], ['agua', M.rompeu + 0.2, 0.2], ['erro', M.bombas, 0.15], ['erro', M.energia, 0.15],
  ['pop', M.manut, 0.18], ['pop', M.projeto, 0.18], ['chuva', M.chuva, 0.15],
  ['ding', M.concreto, 0.2], ['acerto', M.licao, 0.2],
  ['plim', F16.s + 0.1, 0.25], ['latido_cusco2', F16.e + 0.3, 0.4],
];

export const Video10: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const chuva = kf(t, [[SOB_A - 0.6, 0], [SOB_A + 0.8, 1], [F14.s, 1], [SOB_B, 0.3], [SOB_B + 1.2, 0]]);
  const lx = lauroX(t), gx = guriaX(t);
  const lHop = jump(t, 0.05, 0.4, 60) + jump(t, SELO, 0.35, 50);
  const gHop = jump(t, SELO, 0.35, 90) + jump(t, F16.e - 0.5, 0.4, 90);
  /* Cusco: sentado no começo, chega correndo no "Tu aprova?", late (selo) e sai; volta no fim. Nada de Cusco no trecho de 2024. */
  const C_IN = F7.s + 0.2, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.5);
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 560]]) : t > C_OUT ? kf(t, [[C_OUT, 560], [C_OUT + 1.5, 1350]]) : 560;
  const cSit = t < F3.s || t > F16.s;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - F16.e - 0.5) < 0.4;
  const musica = (f: number) => kf(f / FPS, [[SOB_A - 1, 1], [SOB_A, 0.45], [SOB_B, 0.45], [SOB_B + 1.5, 1]]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES} breath={sober(t) ? 0.5 : 1}>
          <GuaibaWorld t={t} flags="rs" />
          {card && <g transform={`translate(540,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : 600},${GROUND - 10 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform="scale(0.5)"><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={false} tiltHead={cStop ? -18 : Math.sin(t * 2) * 12} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={sober(t) ? 0 : Math.sin(t * 3) * 3} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > F16.e - 0.5 && t < 90 ? kf(t, [[F16.e - 0.5, 0], [F16.e - 0.1, 1]]) : 0} />
          </g>
          <g transform={`translate(${gx},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={guriaWalk(t)} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4}
              tilt={sober(t) ? 8 : quem(t) === 'G' ? Math.sin(t * 3) * 5 : 0} />
          </g>
        </Cam>
      </svg>
      <ChuvaSobria t={t} forca={chuva} />
      <HUD num="#010" cat="🌊 HISTÓRIA · PORTO ALEGRE" />
      <BigText t={t} start={0} end={2.4} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={W('fica', 3) - 0.1} b={F1.e + 0.3} text="👀 FICA ATÉ O FINAL" />
      <Chip t={t} a={F2.s + 0.3} b={F2.e + 0.3} text="🤔 A DA ENCHENTE DE 2024?" kind="warn" />
      <Chip t={t} a={F7.s + 0.1} b={SELO - 0.1} text="🐕 TU APROVA, CUSCO?" kind="warn" />
      <Chip t={t} a={F8.s + 0.2} b={F8.e + 0.2} text="🌧️ MAIO DE 2024" kind="bad" />
      <Chip t={t} a={F10.s} b={F10.e + 0.3} text="❓ POR QUE A ÁGUA ENTROU?" />
      <Chip t={t} a={M.licao - 0.1} b={F14.e + 0.3} text="🛠️ CUIDADO O ANO INTEIRO" kind="good" />
      <Chip t={t} a={F15.s} b={F15.e + 0.2} text="🧱 SÓ O MURO NÃO BASTA" kind="warn" />
      {t >= F16.s + 0.6 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F16.s + 0.6, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.88)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 76 }}>COMENTA 👇</div>
            <div style={{ fontSize: 64, color: MUST }}>A TUA CIDADE</div>
            <div style={{ fontSize: 34, marginTop: 10, opacity: 0.9 }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#010" tema="PORTO ALEGRE" cy={860} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F8.s - 0.05)} words={WORDS} y={1545} />
      {t > DURATION_10 - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_10 - 0.5)) / 0.5)})` }} />}
      <Audio src={staticFile('audio/v10_voz.mp3')} />
      <Audio src={staticFile('audio/v10_musica.mp3')} volume={musica} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
