import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, kf, clamp, pop, makeVoice, Word, glossHits } from './lib';
import { Lauro, LauroDefs, Expr, ArmPose } from './chars/Lauro';
import { Guria, GuriaDefs, GuriaExpr, GuriaArms } from './chars/Guria';
import { CuscoSit, CuscoRun, CuscoDefs } from './chars/Others';
import { EstadioWorld } from './scenes/Estadio';
import { StageCalendar, StageTrophies } from './scenes/Gremio';
import {
  VERDE, GRENA, CORES_JUVENTUDE, StageRacha, MetricFundacao, StageNome, StagePapo, StageJaconi, MetricFinal, MetricLiberta,
  StageTitulo, StageQuinta, StageCaJu, StageFusao, StagePatrocinio, Placar, MetricResumo,
} from './scenes/Juventude';
import { Cam, Shot } from './camera';
import { Captions, SeloCusco, Glossario } from './ui/Overlays';
import rmsL from './data/v14L/rms.json';
import wordsL from './data/v14L/words.json';
import falasL from './data/v14L/falas.json';

/* #014 LONGO (YouTube, horizontal 1920x1080, ~3:50) — A história do Juventude, com a Guria.
   Reaproveita as 16 falas do curto + 21 novas. Estádio de dia, verde e branco. Só nome e cores dos clubes. */
export const DURATION_14L = 229.0;
const W = 1920, H = 1080;
const rms = makeVoice(rmsL as number[]);
const FALAS = falasL as { n: number; quem: string; s: number; e: number }[];
const F = (n: number) => FALAS.find((f) => f.n === n)!;
const quem = (t: number) => FALAS.find((f) => t >= f.s - 0.05 && t <= f.e + 0.05)?.quem;
const talkL = (t: number) => (quem(t) === 'L' ? rms(t) : 0);
const talkG = (t: number) => (quem(t) === 'G' ? rms(t) : 0);
const WORDS = wordsL as Word[];
const GLOSS_HITS = glossHits(WORDS, ['bah']);
const norm = (x: string) => x.toLowerCase().replace(/[?!.,…":;]/g, '');
const Wd = (word: string, after = 0) => WORDS.find((x) => x.s >= after - 0.3 && norm(x.w) === norm(word))!.s;
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const jump = (t: number, at: number, dur: number, h: number) => (t > at && t < at + dur ? Math.sin((Math.PI * (t - at)) / dur) * h : 0);
const jumps = (t: number, ats: number[], dur: number, h: number) => ats.reduce((a, x) => a + jump(t, x, dur, h), 0);
const pick = <T,>(t: number, list: [number, T][], def: T): T => {
  let v = def, best = -1e9;
  for (const [a, x] of list) if (t >= a && a >= best) { v = x; best = a; }
  return v;
};

const Fs = Array.from({ length: 37 }, (_, i) => F(i + 1));
const f = (n: number) => Fs[n - 1];
const SELO = f(19).e + 0.35;
const M = {
  sai: Wd('saíram', f(4).s), recreio: Wd('Recreio', f(4).s), ano: Wd('1913', f(5).s), jovens: Wd('35', f(5).s),
  jogo: Wd('jogo', f(6).s), quatro: Wd('4', f(6).s), serrano: Wd('Serrano', f(6).s),
  verde: Wd('verde', f(9).s), muito: Wd('muito', f(11).s), papagaio: Wd('papagaio', f(12).s), peri: Wd('periquito', f(12).s),
  quinta: Wd('Quinta', f(15).s), q1919: Wd('1919', f(15).s), decadas: Wd('décadas', f(15).s), novo: Wd('novo', f(16).s),
  jog: Wd('jogador', f(17).s), tre: Wd('treinador', f(17).s), pre: Wd('presidente', f(17).s), inaug: Wd('inaugurado', f(18).s),
  caxias: Wd('Caxias', f(21).s), cax1935: Wd('1935', f(21).s), flamengo: Wd('Grêmio', f(21).s), tres: Wd('3', f(22).s),
  juntar: Wd('juntar', f(24).s), separou: Wd('separou', f(24).s), casal: Wd('casal', f(25).s),
  italiana: Wd('italiana', f(26).s), prof: Wd('profissionalizar', f(26).s),
  serieB: Wd('Série', f(27).s), goias: Wd('Goiás', f(27).s), invicto: Wd('invicto', f(28).s), g1998: Wd('1998', f(28).s),
  zero: Wd('0', f(30).s), mara: Wd('Maracanã', f(30).s), ida: Wd('ida', f(32).s), bastou: Wd('bastou', f(32).s),
  unico: Wd('único', f(33).s), palmeiras: Wd('Palmeiras', f(34).s), empate: Wd('empate', f(34).s),
};

/* ---------- capítulos (cada um com 10 s ou mais) ---------- */
type Chapter = { a: number; n: string; title: string; year: string };
const CHAPTERS: Chapter[] = [
  { a: 0, n: 'INTRO', title: 'A HISTÓRIA DO JUVENTUDE', year: '1913' },
  { a: f(4).s, n: 'CAP. 1', title: 'A BRIGA QUE CRIOU UM CLUBE', year: '1912–13' },
  { a: f(8).s, n: 'CAP. 2', title: 'POR QUE "JUVENTUDE"?', year: '1913' },
  { a: f(10).s, n: 'CAP. 3', title: 'O APELIDO "PAPO"', year: '1920' },
  { a: f(14).s, n: 'CAP. 4', title: 'A CASA ALVIVERDE', year: '1919–75' },
  { a: f(20).s, n: 'CAP. 5', title: 'CA-JU', year: '1935–73' },
  { a: f(26).s, n: 'CAP. 6', title: 'OS ANOS 90', year: '1993–98' },
  { a: f(30).s, n: 'CAP. 7', title: 'CAMPEÃO DO BRASIL', year: '1999' },
  { a: f(33).s, n: 'CAP. 8', title: 'LIBERTADORES', year: '2000' },
  { a: f(35).s, n: 'FINAL', title: 'UM CLUBE CENTENÁRIO', year: '💚' },
];

/* ---------- quadros (à direita) ---------- */
type Seg = { a: number; b: number; s?: number; draw: (t: number) => React.ReactNode };
const CAP = (i: number) => {
  const c = CHAPTERS[i];
  return { a: c.a, b: c.a + 1.5, draw: (t: number) => <StageTitulo t={t} at={c.a + 0.05} kicker={c.n === 'FINAL' ? 'FINAL' : `CAPÍTULO ${i}`} title={c.title} sub={c.year} /> };
};
const SEGS: Seg[] = [
  { a: 0, b: f(4).s, draw: (t) => <StageTitulo t={t} at={0.15} kicker="⚽ QUARTA DO FUTEBOL · CAXIAS DO SUL" title={'A HISTÓRIA\nDO JUVENTUDE'} sub="do racha de solteiros à Libertadores" /> },
  CAP(1),
  { a: f(4).s + 1.5, b: f(5).s, draw: (t) => <StageRacha t={t} a={f(4).s + 1.5} saiT={M.sai - 0.1} recreioT={M.recreio - 0.2} /> },
  { a: f(5).s, b: f(6).s, draw: (t) => <MetricFundacao t={t} a={f(5).s} anoT={M.ano} jovensT={M.jovens - 0.1} /> },
  { a: f(6).s, b: M.quatro - 0.4, s: 0.6, draw: (t) => <StageCalendar t={t} stampT={M.jogo + 1.6} day="20" month="JULHO" year="1913" stamp="1º JOGO" stampC={VERDE} /> },
  { a: M.quatro - 0.4, b: f(8).s, draw: (t) => <Placar t={t} at={M.quatro - 0.35} casa="JUVENTUDE" fora="SERRANO" gc={4} gf={0} corC={VERDE} corF="#546E7A" rotulo="⚽ O PRIMEIRO JOGO · 20/07/1913" fonte="fonte: Wikipédia (E.C. Juventude)" selo="JÁ ESTREOU GOLEANDO!" seloT={f(7).s} /> },
  CAP(2),
  { a: f(8).s + 1.5, b: f(10).s, draw: (t) => <StageNome t={t} a={f(9).s} coresT={M.verde - 0.1} /> },
  CAP(3),
  { a: f(10).s + 1.5, b: f(14).s, draw: (t) => <StagePapo t={t} a={f(11).s} debocheT={M.muito - 0.2} papagaioT={M.papagaio - 0.3} periT={M.peri - 0.1} /> },
  CAP(4),
  { a: f(14).s + 1.5, b: f(17).s, draw: (t) => <StageQuinta t={t} a={f(15).s - 0.3} anoT={M.q1919 - 0.1} decT={M.decadas - 0.6} /> },
  { a: f(17).s, b: f(18).s, draw: (t) => <StageJaconi t={t} a={f(17).s} jogT={M.jog - 0.1} treT={M.tre - 0.1} preT={M.pre - 0.1} /> },
  { a: f(18).s, b: f(20).s, s: 0.6, draw: (t) => <StageCalendar t={t} stampT={M.inaug + 1.0} day="23" month="MARÇO" year="1975" stamp="INAUGURADO" stampC={VERDE} /> },
  CAP(5),
  { a: f(20).s + 1.5, b: f(22).s, draw: (t) => <StageCaJu t={t} a={f(21).s} caxT={M.cax1935 - 0.2} flaT={M.flamengo - 0.1} /> },
  { a: f(22).s, b: f(23).s, draw: (t) => <Placar t={t} at={f(22).s + 0.1} casa="JUVENTUDE" fora="CAXIAS" gc={3} gf={1} corC={VERDE} corF={GRENA} rotulo="1º CA-JU · 1935 · numa das versões" fonte="fonte: Última Divisão (as fontes divergem)" /> },
  { a: f(23).s, b: f(26).s, draw: (t) => <StageFusao t={t} a={f(23).s} juntaT={M.juntar - 0.2} separaT={M.separou - 0.2} casalT={M.casal - 0.2} /> },
  CAP(6),
  { a: f(26).s + 1.5, b: f(27).s, draw: (t) => <StagePatrocinio t={t} a={f(26).s + 1.5} italiaT={M.italiana - 0.2} proT={M.prof - 0.1} /> },
  { a: f(27).s, b: M.g1998 - 0.3, draw: (t) => <Placar t={t} at={f(27).s + 0.1} casa="JUVENTUDE" fora="GOIÁS" gc={2} gf={1} corC={VERDE} corF="#2E4D2E" rotulo="📅 04/12/1994 · NO JACONI" fonte="fonte: linha do tempo oficial do Juventude" selo="🏆 CAMPEÃO DA SÉRIE B" seloT={M.goias + 0.2} /> },
  { a: M.g1998 - 0.3, b: f(30).s, s: 0.6, draw: (t) => <StageTrophies t={t} items={[[M.g1998 - 0.25, '1994', 'SÉRIE B'], [M.invicto - 0.6, '1998', 'GAÚCHO INVICTO']]} /> },
  CAP(7),
  { a: f(30).s + 1.5, b: f(33).s, draw: (t) => <MetricFinal t={t} a={f(30).s + 1.5} idaT={M.ida - 0.2} zeroT={M.zero - 0.1} campeaoT={M.bastou} /> },
  CAP(8),
  { a: f(33).s + 1.5, b: f(34).s, draw: (t) => <MetricLiberta t={t} a={f(33).s + 1.5} unicoT={M.unico - 0.1} /> },
  { a: f(34).s, b: f(35).s, draw: (t) => <Placar t={t} at={M.palmeiras - 0.3} casa="JUVENTUDE" fora="PALMEIRAS" gc={2} gf={2} corC={VERDE} corF="#1B5E20" rotulo="🌎 LIBERTADORES · CAXIAS · ABRIL DE 2000" fonte="fonte: Palmeiras (site oficial)" /> },
  CAP(9),
  { a: f(35).s + 1.5, b: f(37).s, draw: (t) => <MetricResumo t={t} a={f(35).s + 1.5} /> },
  { a: f(37).s, b: 999, draw: (t) => <StageTitulo t={t} at={f(37).s + 0.1} kicker="E TU? ⚽" title={'QUAL TEU TIME\nDO CORAÇÃO?'} sub="comenta aqui embaixo 👇" /> },
];
const CUTS = SEGS.map((s) => s.a).filter((a) => a > 0);

/* ---------- posições ---------- */
const GROUND = 1040;
const LS = 0.36, GS = 0.38;
const CX = 1300, CY = 455;
const lauroX = (t: number) => kf(t, [[0, -220], [2.4, 300], [f(15).s, 300], [f(15).s + 1.6, 380], [f(20).s, 380], [f(20).s + 1.2, 300], [f(35).s, 300], [f(35).s + 1.5, 360]]);
const lauroWalk = (t: number) => clamp(Math.abs(lauroX(t + 0.05) - lauroX(t - 0.05)) / 12);
const guriaX = (t: number) => kf(t, [[0, 1300], [f(3).s - 1.0, 1300], [f(3).s + 0.1, 640], [f(35).s, 640], [f(35).s + 1.5, 690]]);
const guriaWalk = (t: number) => clamp(Math.abs(guriaX(t + 0.05) - guriaX(t - 0.05)) / 12);

/* ---------- câmera: calma, no máximo um movimento por fala ---------- */
const HALF = (at: number, ease = 1.0): Shot => ({ at, x: 1080, y: 520, z: 1.05, ease });
const CARD = (at: number, ease = 1.0, z = 1.1): Shot => ({ at, x: CX - 260, y: CY + 60, z: z - 0.04, ease });
const LAU = (at: number, ease = 0.6): Shot => ({ at, x: 520, y: 560, z: 1.28, ease });
const GUR = (at: number, ease = 0.4): Shot => ({ at, x: 680, y: 690, z: 1.42, ease });
const WIDE = (at: number, ease = 1.0): Shot => ({ at, x: 960, y: 540, z: 1, ease });
const SHOTS: Shot[] = ([
  { at: 0, x: 0, y: 540, z: 1.3 },
  { at: 2.4, x: 420, y: 540, z: 1.3, ease: 2.2 },
  HALF(f(2).s, 1.4), GUR(f(3).s, 0.5),
  HALF(f(4).s, 0.8), CARD(f(4).s + 2.0, 1.2), CARD(f(5).s + 0.2, 0.8, 1.14), HALF(f(6).s, 0.8), CARD(M.quatro - 0.3, 0.5), GUR(f(7).s, 0.35),
  HALF(f(8).s, 0.6), CARD(f(9).s + 1.0, 1.0),
  GUR(f(10).s, 0.4), CARD(f(11).s + 0.3, 1.0), CARD(M.papagaio - 0.3, 0.8, 1.15), GUR(f(13).s, 0.35),
  GUR(f(14).s, 0.4), CARD(f(15).s + 0.2, 1.0), HALF(f(16).s, 0.8), CARD(f(17).s + 0.3, 0.8), CARD(f(18).s + 0.2, 0.8, 1.14),
  WIDE(f(19).s, 0.6), // Cusco e selo
  GUR(f(20).s, 0.4), CARD(f(21).s + 0.4, 1.0), CARD(f(22).s + 0.2, 0.8, 1.14), GUR(f(23).s, 0.35), CARD(f(24).s + 0.2, 1.0), GUR(f(25).s, 0.35),
  HALF(f(26).s, 0.8), CARD(f(26).s + 2.0, 1.0), CARD(f(27).s + 0.3, 0.8, 1.14), CARD(f(28).s, 0.8), GUR(f(29).s, 0.35),
  HALF(f(30).s, 0.8), CARD(f(30).s + 2.0, 1.0, 1.14), GUR(f(31).s, 0.35), CARD(f(32).s, 0.6),
  HALF(f(33).s, 0.8), CARD(f(33).s + 2.0, 1.0), CARD(f(34).s + 0.3, 0.8, 1.14),
  WIDE(f(35).s, 1.0), CARD(f(35).s + 2.0, 1.2), GUR(f(36).s, 0.4), HALF(f(37).s, 0.8),
  { at: f(37).e - 0.3, x: 760, y: 600, z: 1.12, ease: 1.0 },
] as Shot[]).sort((a, b) => a.at - b.at);
const PUNCHES = [M.quatro + 0.3, M.peri, SELO, M.casal, M.goias + 0.2, M.invicto, M.bastou, M.unico];

/* ---------- atuação ---------- */
const LEXPR: [number, Expr][] = [
  [0, 'delight'], [f(1).e, 'smile'], [f(2).s, 'talk'], [f(3).s, 'smile'], [f(4).s, 'talk'], [f(6).s, 'delight'], [f(6).s + 2, 'talk'], [f(7).s, 'laugh'],
  [f(8).s, 'smile'], [f(9).s, 'talk'], [f(10).s, 'smile'], [f(11).s, 'talk'], [M.muito, 'laugh'], [M.muito + 1.5, 'talk'], [f(12).s, 'wink'], [f(12).s + 1.2, 'talk'], [f(13).s, 'laugh'],
  [f(14).s, 'smile'], [f(15).s, 'talk'], [f(19).s, 'delight'], [SELO, 'laugh'], [f(20).s, 'smile'], [f(21).s, 'talk'], [f(23).s, 'smile'], [f(24).s, 'laugh'], [f(24).s + 1.5, 'talk'],
  [M.separou, 'squint'], [f(25).s, 'laugh'], [f(26).s, 'talk'], [M.goias, 'delight'], [f(28).s, 'talk'], [M.invicto, 'delight'], [f(29).s, 'smile'],
  [f(30).s, 'delight'], [f(31).s, 'smile'], [f(32).s, 'wink'], [f(32).s + 1, 'talk'], [M.bastou, 'delight'], [f(33).s, 'talk'], [M.unico, 'delight'], [f(34).s, 'talk'],
  [f(35).s, 'smile'], [f(35).s + 0.5, 'talk'], [f(36).s, 'laugh'], [f(37).s, 'talk'], [f(37).e, 'smile'],
];
const LARM: [number, ArmPose][] = [
  [0, 'wave'], [2.6, 'down'], [f(2).s + 0.3, 'pointSide'], [f(2).e, 'down'], [f(4).s + 0.4, 'pointSide'], [f(4).e, 'down'], [M.ano - 0.2, 'pointUp'], [f(5).e, 'down'],
  [M.quatro - 0.3, 'thumbsUp'], [f(6).e, 'down'], [f(9).s, 'thumbsUp'], [f(9).s + 1.5, 'down'], [M.muito, 'wag'], [f(11).e, 'down'], [M.papagaio - 0.2, 'pointUp'], [f(12).e, 'down'],
  [f(15).s + 0.3, 'pointSide'], [f(15).e, 'down'], [f(17).s + 0.3, 'pointSide'], [f(17).e, 'down'], [M.inaug, 'pointUp'], [f(18).e, 'down'],
  [f(19).s, 'pointDown'], [SELO + 0.6, 'down'], [f(21).s + 0.2, 'pointSide'], [f(21).e, 'down'], [M.tres - 0.3, 'thumbsUp'], [f(22).e, 'down'], [M.juntar, 'hold'], [M.separou, 'wag'], [f(24).e, 'down'],
  [f(26).s + 0.3, 'pointSide'], [f(26).e, 'down'], [M.goias, 'thumbsUp'], [f(27).e, 'down'], [M.invicto - 0.2, 'pointUp'], [f(28).e, 'down'],
  [M.mara - 0.2, 'thumbsUp'], [f(30).e, 'down'], [f(32).s, 'wag'], [f(32).s + 1.4, 'pointSide'], [f(32).e, 'down'], [M.unico - 0.2, 'pointUp'], [f(33).e, 'down'], [f(34).s + 0.3, 'pointSide'], [f(34).e, 'down'],
  [f(35).s + 0.3, 'hold'], [f(35).e, 'down'], [f(37).s, 'pointSide'], [f(37).e - 0.5, 'thumbsUp'],
];
const GEXPR: [number, GuriaExpr][] = [
  [0, 'smile'], [f(3).s, 'laugh'], [f(3).e, 'smile'], [f(7).s, 'laugh'], [f(7).e, 'smile'], [f(8).s, 'smug'], [f(8).e, 'smile'], [f(10).s, 'talk'], [f(11).s, 'smile'], [M.muito, 'shock'], [M.papagaio, 'laugh'],
  [f(13).s, 'laugh'], [f(14).s, 'talk'], [f(14).e, 'smile'], [SELO, 'laugh'], [f(20).s, 'talk'], [f(20).e, 'smile'], [f(23).s, 'talk'], [f(23).e, 'smile'], [M.separou, 'shock'], [f(25).s, 'laugh'], [f(25).e, 'smile'],
  [M.goias, 'laugh'], [f(28).e, 'smile'], [f(29).s, 'talk'], [f(29).e, 'smile'], [f(31).s, 'shock'], [f(31).e, 'smile'], [M.bastou, 'laugh'], [f(33).s, 'smile'], [f(36).s, 'laugh'], [f(36).e, 'smile'],
];
const GARMS: [number, GuriaArms][] = [
  [0, 'down'], [f(3).s, 'hips'], [f(3).e, 'down'], [f(7).s, 'cheer'], [f(7).e, 'down'], [f(8).s, 'present'], [f(8).e, 'down'], [f(10).s, 'shrug'], [f(10).e, 'down'], [f(13).s, 'cheer'], [f(13).e, 'down'],
  [f(14).s, 'shrug'], [f(14).e, 'down'], [f(20).s, 'count'], [f(20).e, 'down'], [f(23).s, 'shrug'], [f(23).e, 'down'], [f(25).s, 'cross'], [f(25).e, 'down'], [M.goias, 'cheer'], [f(27).e, 'down'],
  [f(29).s, 'present'], [f(29).e, 'down'], [f(31).s, 'shrug'], [f(31).e, 'down'], [M.unico, 'cheer'], [f(33).e, 'down'], [f(36).s, 'cheer'], [f(36).e, 'down'], [f(37).e - 0.5, 'cheer'],
];

/* ---------- etiquetas (em cima do quadro) ---------- */
type K = 'info' | 'warn' | 'bad' | 'good';
const CHIPS: [number, number, string, K][] = [
  [Wd('Juventude', 0) - 0.1, f(1).e + 0.2, '💚🤍 JUVENTUDE · CAXIAS DO SUL', 'good'],
  [f(3).s + 0.2, f(3).e + 0.2, '😂 SOLTEIROS × CASADOS?', 'warn'],
  [M.jovens, f(5).e, '🇮🇹 FILHOS E NETOS DE IMIGRANTES ITALIANOS', 'info'],
  [f(10).s, f(10).e + 0.2, '💬 PAPO?', 'warn'],
  [f(13).s, f(13).e + 0.1, '😂 O DEBOCHE VIROU APELIDO', 'good'],
  [M.novo - 0.3, f(16).e + 0.3, '🏟️ NOME NOVO: ALFREDO JACONI', 'warn'],
  [f(19).s + 0.1, SELO - 0.1, '🐕 TU APROVA, CUSCO?', 'warn'],
  [M.casal - 0.2, f(25).e + 0.3, '😂 QUE NEM CASAL', 'warn'],
  [M.invicto - 0.2, f(28).e + 0.4, '💪 PRIMEIRO GAUCHÃO · INVICTO', 'good'],
  [f(31).s, f(31).e + 0.2, '🏟️ NO MARACANÃ?!', 'info'],
  [M.empate - 0.2, f(34).e + 0.2, '🤝 EMPATE EM CASA', 'info'],
];
const Chip: React.FC<{ t: number; a: number; b: number; text: string; kind: K }> = ({ t, a, b, text, kind }) => {
  if (t < a || t > b) return null;
  const bg = { bad: '#C62828', good: '#2E7D32', warn: MUST, info: 'rgba(20,16,12,.92)' }[kind];
  return (
    <div style={{ position: 'absolute', left: 760, width: 1100, top: 28, display: 'flex', justifyContent: 'center', opacity: clamp((b - t) / 0.2) }}>
      <div style={{ transform: `scale(${pop(t, a)})`, background: bg, color: kind === 'warn' ? '#1E1B18' : '#fff', borderRadius: 30, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: text.length > 34 ? 28 : 34, whiteSpace: 'nowrap', boxShadow: '0 8px 20px rgba(0,0,0,.4)', border: '3px solid rgba(255,255,255,.85)' }}>{text}</div>
    </div>
  );
};

const SFX: [string, number, number][] = [
  ['plim', 0.0, 0.3], ['toin', f(3).s + 0.05, 0.2],
  ...CUTS.map((c) => ['whoosh', c - 0.12, 0.14] as [string, number, number]),
  ...CHAPTERS.slice(1).map((c) => ['ding', c.a + 0.05, 0.22] as [string, number, number]),
  ['boing', M.sai, 0.22], ['pop', M.recreio - 0.2, 0.26], ['tictac', f(5).s + 0.2, 0.14], ['ding', M.ano + 0.1, 0.26], ['patinhas', M.jovens, 0.18],
  ['carimbo', M.jogo + 1.6, 0.35], ['apito', M.quatro - 0.3, 0.18], ['aplauso', M.serrano, 0.2], ['boing', f(7).s, 0.2],
  ['pop', M.verde - 0.1, 0.26], ['buzina', M.muito - 0.2, 0.15], ['pop', M.muito - 0.2, 0.25], ['plim', M.papagaio + 0.2, 0.25], ['boing', M.peri - 0.1, 0.3], ['ding', M.peri + 0.4, 0.22], ['aplauso', f(13).s + 0.3, 0.15],
  ['vento', f(15).s, 0.12], ['pop', M.q1919 - 0.1, 0.25], ['pop', M.decadas - 0.6, 0.2], ['pop', M.decadas - 0.25, 0.2], ['pop', M.decadas + 0.1, 0.2],
  ['pop', M.jog - 0.1, 0.25], ['pop', M.tre - 0.1, 0.25], ['pop', M.pre - 0.1, 0.25], ['carimbo', M.inaug + 1.0, 0.4], ['aplauso', M.inaug + 1.1, 0.2],
  ['patinhas', f(19).s + 0.3, 0.35], ['latido_cusco2', SELO - 0.2, 0.75], ['carimbo', SELO, 0.55], ['patinhas', SELO + 1.55, 0.25],
  ['pop', M.cax1935 - 0.2, 0.25], ['pop', M.flamengo - 0.1, 0.22], ['apito', f(22).s + 0.1, 0.15], ['ding', M.tres, 0.25],
  ['pop', M.juntar - 0.2, 0.25], ['scratch', M.separou - 0.2, 0.22], ['boing', M.casal - 0.2, 0.3], ['latido_cusco2', M.casal + 0.6, 0.25],
  ['pop', M.italiana - 0.2, 0.25], ['riser', M.prof - 1.0, 0.12], ['ding', M.prof - 0.1, 0.25],
  ['apito', f(27).s + 0.1, 0.15], ['aplauso', M.goias + 0.2, 0.3], ['carimbo', M.goias + 0.2, 0.3], ['pop', M.g1998 - 0.25, 0.25], ['pop', M.invicto - 0.6, 0.25], ['aplauso', M.invicto, 0.25],
  ['pop', M.zero - 0.1, 0.25], ['apito', M.mara, 0.18], ['toin', f(31).s, 0.2], ['pop', M.ida - 0.2, 0.25], ['carimbo', M.bastou, 0.35], ['aplauso', M.bastou + 0.1, 0.35],
  ['riser', M.unico - 1.0, 0.14], ['ding', M.unico, 0.28], ['apito', M.palmeiras - 0.3, 0.15], ['pop', M.empate, 0.22],
  ['tictac', f(35).s + 1.6, 0.12], ['aplauso', f(36).s + 0.3, 0.2], ['plim', f(37).s + 0.1, 0.25], ['latido_cusco2', f(37).e + 0.3, 0.4],
];

export const Video14L: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const seg = SEGS.find((s) => t >= s.a && t < s.b) ?? SEGS[SEGS.length - 1];
  const ch = [...CHAPTERS].reverse().find((c) => t >= c.a) ?? CHAPTERS[0];
  const lastCut = CUTS.filter((c) => c <= t).pop() ?? -1;
  const flash = lastCut > 0 && t - lastCut < 0.08 ? 1 - (t - lastCut) / 0.08 : 0;
  const lx = lauroX(t), gx = guriaX(t);
  const lHop = jumps(t, [0.05, M.quatro + 0.3, SELO, M.goias + 0.2, M.bastou], 0.4, 90);
  const gHop = jumps(t, [f(3).s + 0.2, f(7).s, f(13).s, SELO, M.goias + 0.3, M.unico, f(36).s + 0.2, f(37).e - 0.5], 0.38, 80);
  /* Cusco (1 em cada 3 cenas): sentado na abertura; atravessa na Quinta dos Pinheiros; chega no "Tu aprova?" e carimba;
     sentado no "que nem casal"; atravessa na Série B; sentado no fim. */
  const C_IN = f(19).s + 0.2, C_STOP = SELO - 0.35, C_OUT = SELO + 1.55;
  const crA = t > f(15).s + 0.5 && t < f(15).s + 4.0, crB = t > f(27).s + 0.5 && t < f(27).s + 4.0;
  const cRun = (t > C_IN && t < C_STOP) || (t > C_OUT && t < C_OUT + 1.6) || crA || crB;
  const cStop = t >= C_STOP && t <= C_OUT;
  const cX = crA ? kf(t, [[f(15).s + 0.5, 2150], [f(15).s + 4.0, -250]]) : crB ? kf(t, [[f(27).s + 0.5, -250], [f(27).s + 4.0, 2150]])
    : t < C_STOP ? kf(t, [[C_IN, -250], [C_STOP, 470]]) : t > C_OUT ? kf(t, [[C_OUT, 470], [C_OUT + 1.6, 2150]]) : 470;
  const cDir = crA ? -1 : 1;
  const cSit = t < f(4).s || (t > f(24).e && t < f(26).s) || t > f(35).s;
  const latindo = Math.abs(t - SELO) < 0.4 || Math.abs(t - M.casal - 0.6) < 0.3 || Math.abs(t - f(37).e - 0.5) < 0.4;
  const segIn = clamp((t - seg.a) / 0.3);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute' }}>
        <LauroDefs />
        <GuriaDefs />
        <CuscoDefs />
        <Cam t={t} w={W} h={H} shots={SHOTS} punches={PUNCHES} breath={0.8}>
          <EstadioWorld t={t} w={W} h={H} cores={CORES_JUVENTUDE} noite={0} bandeiras={[['#1B7A3A', '#FFFFFF', '#1B7A3A'], ['#FFFFFF', '#1B7A3A', '#FFFFFF']]} />
          {!(t > SELO - 0.3 && t < SELO + 1.9) && (
            <g transform={`translate(${CX},${CY + (1 - segIn) * 30}) scale(${seg.s ?? 0.8})`} opacity={0.4 + 0.6 * segIn}>{seg.draw(t)}</g>
          )}
          {(cRun || cStop || cSit) && (
            <g transform={`translate(${cRun || cStop ? cX : 470},${GROUND - 8 - (latindo ? Math.abs(Math.sin(t * 22)) * 10 : 0)})`}>
              {cRun ? (
                <g transform={`scale(${0.5 * cDir},0.5)`}><CuscoRun t={t} bread={false} /></g>
              ) : (
                <g transform="scale(0.5)"><CuscoSit t={t} chew={false} tiltHead={cStop ? -18 : Math.sin(t * 2) * 12} /></g>
              )}
            </g>
          )}
          <g transform={`translate(${lx},${GROUND}) scale(${LS})`}>
            <Lauro t={t} talk={talkL(t)} expr={pick(t, LEXPR, 'talk')} arm={pick(t, LARM, 'down')} armWobble={Math.sin(t * 3) * 3} walk={lauroWalk(t)} hop={lHop / LS}
              cuiaRaise={t > f(37).e - 0.5 ? kf(t, [[f(37).e - 0.5, 0], [f(37).e - 0.1, 1]]) : 0} />
          </g>
          <g transform={`translate(${gx},${GROUND}) scale(${-GS},${GS})`}>
            <Guria t={t} talk={talkG(t)} expr={pick(t, GEXPR, 'smile')} arms={pick(t, GARMS, 'down')} walk={guriaWalk(t)} hop={gHop / GS} gaze={quem(t) === 'L' ? 1 : 0.4} />
          </g>
        </Cam>
      </svg>

      {/* cabeçalho: selo do canal + capítulo + ano */}
      <div style={{ position: 'absolute', left: 36, top: 28, fontFamily: FONT }}>
        <div style={{ display: 'inline-block', background: 'rgba(20,16,12,.85)', borderRadius: 12, padding: '7px 16px', fontWeight: 900, fontSize: 26, color: '#fff' }}>
          <span style={{ color: MUST }}>BAH, TU SABIA?</span> · #014 · ⚽ FUTEBOL GAÚCHO
        </div>
        <div style={{ marginTop: 10, display: 'flex', alignItems: 'baseline', gap: 14, transform: `scale(${pop(t, ch.a, 0.3) || 1})`, transformOrigin: 'left' }}>
          <span style={{ background: VERDE, color: '#fff', fontWeight: 900, fontSize: 24, padding: '4px 12px', borderRadius: 8 }}>{ch.n}</span>
          <span style={{ color: '#fff', fontWeight: 900, fontSize: 30, WebkitTextStroke: '6px rgba(20,16,12,.85)', paintOrder: 'stroke fill' }}>{ch.title}</span>
        </div>
        <div style={{ color: MUST, fontWeight: 900, fontSize: 56, WebkitTextStroke: '8px rgba(20,16,12,.85)', paintOrder: 'stroke fill' }}>{ch.year}</div>
      </div>

      {CHIPS.map(([a, b, text, kind], i) => <Chip key={i} t={t} a={a} b={b} text={text} kind={kind} />)}
      <SeloCusco t={t} at={SELO} num="#014" tema="JUVENTUDE" cx={CX} cy={470} size={560} />
      <Glossario t={t} hits={GLOSS_HITS} y={820} hidden={t > SELO - 0.2 && t < SELO + 1.9} />
      <Captions t={t} hidden={t < 0.05 || (t > SELO && t < SELO + 1.6)} words={WORDS} y={948} size={60} left={760} right={60} />

      {flash > 0 && <AbsoluteFill style={{ backgroundColor: `rgba(255,255,255,${flash * 0.5})` }} />}
      {t > DURATION_14L - 0.5 && <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${clamp((t - (DURATION_14L - 0.5)) / 0.5)})` }} />}

      <Audio src={staticFile('audio/v14L_voz.mp3')} />
      <Audio src={staticFile('audio/v14L_musica.mp3')} />
      {SFX.map(([name, at, vol], i) => (
        <Sequence key={i} from={Math.max(0, Math.round(at * FPS))} durationInFrames={Math.round(5 * FPS)} layout="none">
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
