import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { PadariaWorld, CardLivro, CardTraduz, MapaPao, XisCresce, CardPechada } from './scenes/Padaria';
import { Cam, Shot } from './camera';
import { HUD, BigText, Captions, SeloCusco, Glossario, Phrase } from './ui/Overlays';
import rms14 from './data/v14/rms.json';
import words14 from './data/v14/words.json';
import falas14 from './data/v14/falas.json';

/* #014 (curto, vertical) — versão nova do #001: "pede um cacetinho em São Paulo pra ver".
   Dicionário gaúcho com a Guria. Cenário próprio: esquina de Porto Alegre de manhã cedo (PadariaWorld).
   Selo do Cusco no meio: ele rouba um cacetinho do saco no banquinho. */
export const DURATION_14 = 89.2;
const rms = makeVoice(rms14 as number[]);
const FALAS = falas14 as { n: number; quem: string; s: number; e: number }[];
const F = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = words14 as Word[];
/* as palavras do dicionário ganham card próprio; o popup fica só pras soltas (guria, te aprochega, cusco) */
const GLOSS_HITS = glossHits(WORDS, ['bah', 'cacetinho', 'cacetinhos', 'bergamota', 'sinaleira', 'pechada', 'tri']);
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…"]/g, '');
const W = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def, best = -1e9;
  for (const [a, x] of list) if (t >= a && a >= best) { v = x; best = a; }
  return v;
};

const [F1, F3, F4, F5, F6, F7, F8, F9, F10, F11, F12, F13, F14, F15, F16, F17, F18, F19] = [1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19].map(F);
const SELO = F13.e + 0.35;
const M = {
  dic: W('dicionário', F4.s), pao: W('pão', F5.s), minas: W('Minas', F7.s), ceara: W('Ceará', F7.s), para: W('Pará', F7.s),
  tang: W('tangerina', F9.s), mex: W('mexerica', F9.s), ponca: W('poncã', F9.s), pronto: W('pronto', F9.s),
  sema: W('semáforo', F10.s), farol: W('farol', F10.s), prato: W('prato', F11.s), ovo: W('ovo', F11.s), milho: W('milho', F11.s), ervilha: W('ervilha', F11.s),
  tri: W('Tri', F12.s), roubou: W('roubou', F14.s), pechada: W('pechada', F15.s), batida: W('batida', F17.s),
  errado: W('errado', F18.s), gaucho: W('gaúcho', F18.s), comenta: W('Comenta', F19.s), curtida: W('curtida', F19.s),
};

const GROUND = 1868;
const LS = 0.38, GS = 0.4;
/* o Lauro sai pela porta da padaria (x≈765) e vem pra esquerda */
const lauroX = (t: number) => kf(t, [[0, 765], [0.5, 765], [2.6, 300], [F19.s - 0.4, 300], [F19.s + 0.8, 340]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const guriaX = (t: number) => kf(t, [[0, 1300], [F3.s - 1.0, 1300], [F3.s + 0.1, 830], [F18.s - 0.3, 830], [F18.s + 0.5, 790]]);
const guriaWalk = (t: number) => clamp(Math.abs(guriaX(t + 0.05) - guriaX(t - 0.05)) / 12);

/* ---------- quadros ---------- */
type Card = { a: number; b: number; draw: (t: number) => React.ReactNode };
const CARDS: Card[] = [
  { a: M.dic - 0.4, b: F4.e + 0.15, draw: (t) => <CardLivro t={t} a={M.dic - 0.4} /> },
  { a: F5.s - 0.05, b: F5.e + 0.25, draw: (t) => <CardTraduz t={t} a={F5.s - 0.05} flipT={M.pao - 0.15} de="CACETINHO" para="PÃO FRANCÊS" emoji="🥖" /> },
  {
    a: F7.s - 0.1, b: F7.e + 0.3, draw: (t) => (
      <MapaPao t={t} a={F7.s - 0.1} fonte="FONTES: ITATIAIA, GUIA MICHELIN, CORREIO BRAZILIENSE" pins={[
        { at: F7.s + 0.3, lon: -53.3, lat: -29.8, nome: 'CACETINHO', uf: 'RIO GRANDE DO SUL', lado: 1 },
        { at: M.minas - 0.1, lon: -44.5, lat: -18.5, nome: 'PÃO DE SAL', uf: 'MINAS GERAIS', lado: -1, dy: 70, cor: '#8FD19E' },
        { at: M.ceara - 0.1, lon: -39.5, lat: -5.2, nome: 'CARIOQUINHA', uf: 'CEARÁ', lado: -1, dy: -70, cor: '#8FD19E' },
        { at: M.para - 0.1, lon: -52.5, lat: -4, nome: 'PÃO CARECA', uf: 'PARÁ', lado: -1, dy: 70, cor: '#8FD19E' },
      ]} />
    ),
  },
  {
    a: F9.s - 0.05, b: F9.e + 0.25, draw: (t) => (
      <CardTraduz t={t} a={F9.s - 0.05} flipT={M.tang - 0.15} de="BERGAMOTA" para="TANGERINA" emoji="🍊"
        extras={[{ at: M.mex - 0.05, text: 'OU MEXERICA' }, { at: M.ponca - 0.05, text: 'OU PONCÃ' }]} />
    ),
  },
  {
    a: F10.s - 0.05, b: F10.e + 0.2, draw: (t) => (
      <CardTraduz t={t} a={F10.s - 0.05} flipT={M.sema - 0.15} de="SINALEIRA" para="SEMÁFORO" emoji="🚦" extras={[{ at: M.farol - 0.1, text: 'EM SP: FAROL' }]} />
    ),
  },
  {
    a: F11.s - 0.05, b: F11.e + 0.2, draw: (t) => (
      <XisCresce t={t} a={F11.s - 0.05} growT={M.prato - 0.5} labels={[{ at: M.ovo - 0.05, text: 'OVO' }, { at: M.milho - 0.05, text: 'MILHO' }, { at: M.ervilha - 0.05, text: 'ERVILHA' }]} />
    ),
  },
  { a: F17.s - 0.05, b: F17.e + 0.2, draw: (t) => <CardPechada t={t} a={F17.s - 0.05} hitT={M.batida} /> },
];

/* ---------- câmera: no máximo um movimento por fala ---------- */
const CARD = (at: number, ease?: number): Shot => ({ at, x: 540, y: 830, z: 1.05, ease });
const WIDE = (at: number, ease?: number): Shot => ({ at, x: 540, y: 960, z: 1, ease });
const LAU = (at: number, ease?: number, z = 1.28): Shot => ({ at, x: 330, y: 1460, z, ease });
const GUR = (at: number, ease?: number, z = 1.34): Shot => ({ at, x: 800, y: 1560, z, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 700, y: 1350, z: 1.22 },
  { at: 2.6, x: 540, y: 1250, z: 1.1, ease: 2.0 },
  GUR(F3.s, 0.4),
  LAU(F4.s - 0.1, 0.5, 1.2),
  CARD(M.dic - 0.6, 0.5),
  CARD(F6.s + 0.6, 0.5),
  GUR(F8.s, 0.4, 1.28),
  CARD(F9.s, 0.5),
  WIDE(F12.s, 0.5),
  { at: F13.s + 0.4, x: 520, y: 1450, z: 1.15, ease: 0.6 }, // abre pro Cusco, o banquinho e o selo
  GUR(F14.s, 0.4, 1.25),
  { at: M.pechada - 0.1, x: 330, y: 1380, z: 1.34, ease: 3.6 }, // aproximação lenta e dramática
  GUR(F16.s, 0.3, 1.36),
  CARD(F17.s, 0.5),
  WIDE(F18.s, 0.6),
  { at: F19.e - 0.3, x: 540, y: 1420, z: 1.14, ease: 0.8 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.pechada, SELO, M.batida];

/* ---------- expressões e poses ---------- */
const LEXPR: [number, Expr][] = [[0, 'delight'], [F1.e, 'smile'], [F3.s, 'smile'], [F4.s, 'laugh'], [F4.s + 0.8, 'talk'], [F5.s, 'smile'], [F7.s, 'talk'], [F9.s, 'wink'], [F9.s + 0.6, 'talk'], [M.pronto, 'smile'], [F10.s, 'talk'], [F11.s, 'delight'], [W('janta', F11.s), 'laugh'], [F12.s, 'smile'], [F13.s, 'delight'], [SELO, 'shock'], [M.roubou, 'angry'], [F14.e, 'smile'], [F15.s, 'squint'], [F16.s, 'squint'], [F17.s, 'laugh'], [F17.s + 1.2, 'talk'], [F18.s, 'smile'], [F19.s, 'talk'], [F19.e, 'smile']];
const LARM: [number, ArmPose][] = [[0, 'wave'], [2.8, 'down'], [F4.s + 0.3, 'wave'], [F4.s + 2.0, 'down'], [F5.s + 0.3, 'pointSide'], [F5.e, 'down'], [F7.s, 'pointUp'], [F7.e, 'down'], [F9.s + 0.3, 'pointSide'], [M.pronto - 0.2, 'thumbsUp'], [F9.e, 'down'], [F10.s, 'pointUp'], [F10.e, 'down'], [F11.s, 'pointSide'], [F11.e, 'down'], [F13.s, 'pointDown'], [SELO + 0.4, 'down'], [M.roubou, 'wag'], [F14.e + 0.2, 'down'], [F15.s + 0.2, 'wag'], [F15.e - 1.0, 'down'], [F17.s, 'pointSide'], [F17.e, 'down'], [F18.e - 1.0, 'thumbsUp'], [F18.e + 0.2, 'down'], [F19.s, 'pointDown'], [F19.e - 0.5, 'wave']];
const GEXPR: [number, GuriaExpr][] = [[0, 'smile'], [F3.s, 'smug'], [W('Tio', F3.s), 'laugh'], [F3.e, 'smile'], [F5.s, 'smile'], [F6.s, 'talk'], [F7.s, 'smile'], [M.para, 'laugh'], [F8.s, 'talk'], [F9.s, 'smile'], [F11.s, 'shock'], [M.ovo, 'smile'], [F12.s, 'laugh'], [F12.e, 'smile'], [SELO, 'shock'], [F14.s, 'laugh'], [F14.e, 'smile'], [F15.s, 'smile'], [F16.s, 'pout'], [F17.s, 'shock'], [F17.s + 1.0, 'laugh'], [F18.s, 'smug'], [M.gaucho, 'laugh'], [F18.e, 'smile']];
const GARMS: [number, GuriaArms][] = [[0, 'down'], [F3.s, 'hips'], [W('Tio', F3.s), 'shrug'], [F3.e, 'down'], [F6.s, 'present'], [F6.e, 'down'], [F8.s, 'shrug'], [F8.e, 'down'], [F12.s, 'cheer'], [F12.e + 0.2, 'down'], [F14.s, 'present'], [F14.e, 'down'], [F16.s, 'shrug'], [F16.e, 'down'], [F18.s, 'hips'], [M.gaucho - 0.1, 'cheer'], [F18.e, 'skirt'], [F19.s, 'down'], [F19.e - 0.5, 'cheer']];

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
  ['plim', 0.0, 0.3], ['passo', 0.6, 0.2], ['passo', 1.3, 0.2], ['passo', 2.0, 0.2],
  ['scratch', F3.s - 0.1, 0.28], ['boing', W('Cacetinho?', F3.s), 0.18],
  ['whoosh', M.dic - 0.4, 0.22], ['pop', M.dic + 0.2, 0.22],
  ['whoosh', F5.s - 0.05, 0.22], ['ding', M.pao, 0.24],
  ['whoosh', F7.s - 0.1, 0.22], ['pop', F7.s + 0.3, 0.24], ['pop', M.minas, 0.24], ['pop', M.ceara, 0.24], ['pop', M.para, 0.24], ['toin', W('careca', F7.s), 0.18],
  ['whoosh', F9.s - 0.05, 0.22], ['ding', M.tang, 0.24], ['pop', M.mex, 0.22], ['pop', M.ponca, 0.22], ['acerto', M.pronto, 0.22],
  ['whoosh', F10.s - 0.05, 0.22], ['ding', M.sema, 0.24], ['buzina', M.farol, 0.12],
  ['whoosh', F11.s - 0.05, 0.22], ['riser', M.prato - 0.8, 0.12], ['boom', M.prato - 0.1, 0.2], ['pop', M.ovo, 0.22], ['pop', M.milho, 0.22], ['pop', M.ervilha, 0.22],
  ['plim', M.tri, 0.22], ['ding', M.tri + 0.25, 0.18],
  ['patinhas', F13.s + 0.3, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', SELO + 1.55, 0.3],
  ['riser', M.pechada - 1.6, 0.12],
  ['toin', M.batida, 0.24], ['buzina', M.batida + 0.25, 0.16],
  ['aplauso', M.gaucho, 0.18], ['plim', F19.s + 0.1, 0.25], ['latido_cusco2', F19.e + 0.3, 0.4],
];

export const Video14: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const card = CARDS.find((c) => t >= c.a && t <= c.b);
  const cIn = card ? clamp((t - card.a) / 0.35) * clamp((card.b - t) / 0.25) : 0;
  const lx = lauroX(t), gx = guriaX(t);
  const lHop = jump(t, M.pronto, 0.35, 40) + jump(t, SELO, 0.35, 50);
  const gHop = jump(t, M.tri, 0.4, 90) + jump(t, SELO, 0.35, 80) + jump(t, M.gaucho, 0.4, 90) + jump(t, F19.e - 0.5, 0.4, 90);
  /* Cusco: sentado perto do banquinho no começo; no "Tu aprova?" chega correndo, late (selo), pega um cacetinho do saco e sai correndo;
     volta no fim mastigando o pão. */
  const C_IN = F13.s + 0.2, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.6);
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 520]]) : t > C_OUT ? kf(t, [[C_OUT, 520], [C_OUT + 1.6, 1400]]) : 520;
  const cSit = t < F3.s || t > F18.s;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - F19.e - 0.5) < 0.4;
  const pechadaT = t >= M.pechada - 0.1 && t < F16.e;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute', filter: pechadaT ? `saturate(${0.45})` : undefined }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} shots={SHOTS} punches={PUNCHES}>
          <PadariaWorld t={t} porta={kf(t, [[0, 0.1], [0.45, 1], [2.4, 1], [3.0, 0]])} luz={t >= F10.s && t < F12.s ? 'red' : t >= M.batida - 0.5 && t < F18.s ? 'red' : 'green'} saco={t < C_OUT} />
          {card && <g transform={`translate(540,${780 + (1 - cIn) * 50}) scale(${0.82 * (0.92 + 0.08 * cIn)})`} opacity={cIn}>{card.draw(t)}</g>}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : 600},${GROUND - 10 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform="scale(0.5)"><CuscoRun t={t} bread={t > C_OUT} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={t > F18.s} tiltHead={cStop ? -18 : Math.sin(t * 2) * 12} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 3) * 3} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > M.gaucho - 0.3 && t < F19.s ? kf(t, [[M.gaucho - 0.3, 0], [M.gaucho + 0.1, 1]]) : 0} />
          </g>
          <g transform={`translate(${gx},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={guriaWalk(t)} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4} />
          </g>
        </Cam>
      </svg>
      <HUD num="#014" cat="🗣️ DICIONÁRIO GAÚCHO" />
      <BigText t={t} start={0} end={2.4} lines={['BAH, TU', 'SABIA…?']} y={330} size={120} />
      <Chip t={t} a={W('Paulo', 0) - 0.1} b={F1.e + 0.2} text="📍 SÃO PAULO" kind="warn" />
      <Chip t={t} a={F3.s} b={F3.e + 0.2} text="🤨 OI?! CACETINHO?!" kind="bad" />
      <Chip t={t} a={F6.s} b={F6.e + 0.1} text="🗺️ E NO RESTO DO BRASIL?" />
      <Chip t={t} a={F8.s} b={F8.e + 0.1} text="🍊 E BERGAMOTA?" />
      <Chip t={t} a={M.tri - 0.05} b={F12.e + 0.4} text="👍 TRI = MUITO" kind="good" y={380} />
      <Chip t={t} a={F13.s + 0.1} b={SELO - 0.1} text="🐕 TU APROVA, CUSCO?" kind="warn" />
      <Chip t={t} a={M.roubou - 0.1} b={F14.e + 0.3} text="🥖 O CUSCO ROUBOU O CACETINHO!" kind="bad" />
      <BigText t={t} start={M.pechada - 0.05} end={F16.e + 0.1} lines={['PECHADA?']} y={560} size={150} shake={6} />
      <Phrase t={t} start={F18.s} end={F18.e + 0.3} y={330} lines={[{ text: 'AQUI A GENTE NÃO FALA ERRADO…', at: M.errado - 0.2 }, { text: 'A GENTE FALA GAÚCHO!', at: M.gaucho - 0.3 }]} />
      {t >= F19.s + 0.5 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 330, textAlign: 'center', transform: `scale(${pop(t, F19.s + 0.5, 0.25)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.88)', borderRadius: 34, padding: '26px 40px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.15 }}>
            <div style={{ fontSize: 76 }}>COMENTA 👇</div>
            <div style={{ fontSize: 58, color: MUST }}>A TUA CIDADE</div>
            <div style={{ fontSize: 36, marginTop: 8 }}>🥖 E COMO CHAMA O PÃO AÍ?</div>
            {t >= M.curtida - 0.6 && <div style={{ fontSize: 34, marginTop: 10, opacity: 0.92, transform: `scale(${pop(t, M.curtida - 0.6)})` }}>A MAIS CURTIDA É O PRÓXIMO VÍDEO</div>}
          </div>
        </div>
      )}
      <SeloCusco t={t} at={SELO} num="#014" tema="CACETINHO" cy={860} />
      <Glossario t={t} hits={GLOSS_HITS} hidden={(t > SELO - 0.2 && t < SELO + 1.9) || !!card} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < F14.s - 0.05)} words={WORDS} y={1545} />
      {t > DURATION_14 - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_14 - 0.5)) / 0.5)})` }} />}
      <Audio src={staticFile('audio/v14_voz.mp3')} />
      <Audio src={staticFile('audio/v14_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
