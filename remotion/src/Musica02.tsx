import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from 'remotion';
import './fonts';
import { FPS, MUST, clamp, pop, easeOut, easeInOut } from './lib';
import { HUD } from './ui/Overlays';
import TL from './data/m02/timeline.json';
import { Boneco, CuscoC, LAURO_C, PIA_C, GURIA_C, OL, BandeiraRS } from './chars/Chapado';
import { CavaloC, Ceu, Chao, Bando, Brotam, Coracoes } from './Musica01D';
import { Nuvem, Morros, Araucaria, Umbu, Cerca, Tufo, Sol, Onom } from './Musica01C';

/* "Bah, que música!" #02 · Entrando no Bororé (Grupo Quero Quero; composição de Elton Saldanha e João Sampaio)
 * Pedido da @ivandasilva_batista nos comentários. Estilo chapado do #01 (Musica01D), 1 minuto: começa direto em
 * "Chapéu grande, lenço negro" (sem a parte lenta) e vai até o refrão. O "Vito" da letra é o Lauro, a cavalo.
 * Áudio: public/audio/m02_musica.mp3 (38,5–60,3 s + 68,5–103 s da gravação, emenda de 2 batidas, sem os versos da perdiz). */
type W = { w: string; s: number };
const LIN = TL.linhas as { s: number; e: number; w: W[] }[];
const BEATS = TL.beats as number[];
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const G = 1220;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const L = (i: number) => LIN[i].s;
const FIM = 54.6; // card final + pergunta do Lauro
export const DURATION_M02 = FIM + 5.2;
export const POPUPS_M02 = [10.2, FIM + 0.5];
const beatN = (t: number) => { let i = 0; while (i + 1 < BEATS.length && BEATS[i + 1] <= t) i++; const a = BEATS[i], b = BEATS[i + 1] ?? a + 0.745; return i + clamp((t - a) / (b - a)); };

/* o Lauro a cavalo: o quadril dele em cima do lombo, acompanhando o balanço do cavalo */
const Cavaleiro: React.FC<{ x: number; y: number; t: number; s?: number; galope?: number; vel?: number; rot?: number; cara?: 'sorri' | 'espanto' | 'canta' | 'ri'; aceno?: number; flip?: boolean; bandeira?: boolean }> = ({ x, y, t, s = 1, galope = 0.5, vel = 5, rot = 0, cara = 'sorri', aceno = 0, flip, bandeira }) => {
  const hs = 1.3 * s; // cavalo maior que a pessoa (proporção de verdade)
  const bob = -Math.abs(Math.sin(t * vel)) * 14 * galope * hs;
  const r = (rot * Math.PI) / 180;
  const sx = -20 * hs, sy = -236 * hs; // lombo
  const px = -90 * hs, py = -60 * hs; // pivô do empinar
  const rx = px + (sx - px) * Math.cos(r) - (sy - py) * Math.sin(r), ry = py + (sx - px) * Math.sin(r) + (sy - py) * Math.cos(r);
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -1 : 1},1)`}>
      <CavaloC x={0} y={0} t={t} s={hs} cor="#7A4A26" crina="#2A1A10" galope={galope} vel={vel} rot={rot} arreio />
      <g transform={`translate(${rx},${ry + bob})`}>
        <Boneco t={t} look={LAURO_C} s={0.82 * s} pose="monta" fase={t * vel} andar={galope} cara={cara} aceno={aceno} />
        {(() => {
          // boca do cavalo (argola do freio) em coordenadas do cavalo, girada junto quando ele empina
          const bx0 = 261 * hs, by0 = -275 * hs;
          const bx = px + (bx0 - px) * Math.cos(r) - (by0 - py) * Math.sin(r) - rx, byy = py + (bx0 - px) * Math.sin(r) + (by0 - py) * Math.cos(r) - ry;
          const hx = 126 * s, hy = -62 * s + (aceno ? 0 : Math.sin(t * 3) * 3 * s); // mão da frente do Lauro
          const mx = (bx + hx) / 2, my = Math.max(byy, hy) + 40 * s; // a rédea faz uma barriguinha
          return <path d={`M${hx},${hy} Q${mx},${my} ${bx},${byy}`} stroke="#3A2418" strokeWidth={6 * s} fill="none" strokeLinecap="round" />;
        })()}
        {bandeira && <g transform={`translate(${-60 * s},${-330 * s})`}><line x1={0} y1={200 * s} x2={0} y2={-80 * s} stroke="#6B4A2E" strokeWidth={10} /><BandeiraRS t={t} x={4} y={-78 * s} w={150 * s} h={100 * s} /></g>}
      </g>
    </g>
  );
};
const Cruz: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-14} y={-330} width={28} height={330} rx={4} fill="#8A6038" stroke={OL} strokeWidth={6} />
    <rect x={-90} y={-260} width={180} height={26} rx={4} fill="#8A6038" stroke={OL} strokeWidth={6} />
    <path d="M-60,-12 C-40,-40 40,-40 60,-12 Z" fill="#9A9088" stroke={OL} strokeWidth={5} />
    {[-46, -24, 26, 48].map((fx, i) => <g key={i}><line x1={fx} y1={-14} x2={fx} y2={-60} stroke="#3E7A2E" strokeWidth={4} /><circle cx={fx} cy={-64} r={10} fill={['#FF5A8A', '#FFD54F', '#FFFFFF', '#B57BFF'][i]} stroke={OL} strokeWidth={3} /></g>)}
    {[-70, 70].map((vx, i) => <g key={i}><rect x={vx - 8} y={-40} width={16} height={34} fill="#F5EFE0" stroke={OL} strokeWidth={3} /><ellipse cx={vx} cy={-48 - Math.sin(t * 9 + i) * 2} rx={5} ry={9} fill="#FFB020" /></g>)}
  </g>
);
const Moldura: React.FC<{ k: number }> = ({ k }) => (
  <g opacity={k}>
    <rect x={30} y={250} width={1020} height={1100} fill="none" stroke="#C8962E" strokeWidth={60 * k} />
    <rect x={60} y={280} width={960} height={1040} fill="none" stroke="#7A5418" strokeWidth={8} />
    <rect x={0} y={220} width={1080} height={1160} fill="none" stroke="#F2CF6A" strokeWidth={6} />
  </g>
);

type C = React.FC<{ t: number; a: number; d: number }>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: 'absolute' }}>{children}</svg>;
const Fundo: React.FC<{ t: number; id: string; a: string; b: string; sol?: [number, number, number]; nuvens?: boolean; tom?: string }> = ({ t, id, a, b, sol, nuvens = true, tom = '#E8A25A' }) => (
  <>
    <Ceu id={id} a={a} b={b} />
    {sol && <Sol x={sol[0]} y={sol[1]} r={sol[2]} t={t} c="#FFD27A" />}
    {nuvens && <g transform={`translate(${t * 10},0)`}><Nuvem x={180} y={360} c="#FFD9C0" /><Nuvem x={760} y={520} s={0.8} c="#FFE2CF" /></g>}
    <Morros y={980} c="#B9905A" amp={110} per={900} ph={0.6} />
    <Morros y={1080} c={tom} amp={80} per={700} ph={2.1} line="#9A6A38" />
  </>
);

/* 1 · "Chapéu grande, lenço negro / Jeitão calmo de quem chega": o Lauro chega a cavalo, no passo, com o Cusco atrás */
const Chegada: C = ({ t }) => {
  const x = lerp(-220, 560, easeOut(clamp(t / 7.2)));
  return (
    <Svg>
      <Fundo t={t} id="c1" a="#5E3A7A" b="#FFB070" sol={[820, 900, 130]} />
      <Chao c="#8DA24A" y={1120} />
      <path d="M-50,1330 C300,1250 700,1300 1130,1240 L1130,1380 C700,1420 300,1380 -50,1440 Z" fill="#D9A86A" stroke="#B88848" strokeWidth={5} />
      <Cerca x0={-40} x1={1120} y={1180} />
      <Umbu x={960} y={1170} s={0.75} t={t} />
      <g transform={`translate(${x - 250},${G + 150})`}><CuscoC t={t} fase={t * 7} trote={1} s={0.85} /></g>
      <Cavaleiro x={x} y={G + 90} t={t} s={1.0} galope={t < 7.2 ? 0.5 : 0} vel={5} />
      {[60, 380, 1000].map((tx, i) => <Tufo key={i} x={tx} y={1400} t={t} s={1.3} c="#6A8A34" />)}
    </Svg>
  );
};

/* 2 · "Na tarde em tons de aquarela / Lembra um quadro do Berega": vira um quadro de moldura dourada */
const Aquarela: C = ({ t, a }) => {
  const x = lerp(120, 900, clamp((t - a) / 8));
  const q = clamp((t - L(3) + 0.2) / 0.8);
  return (
    <Svg>
      <Ceu id="c2" a="#7A5BA8" b="#FFC08A" />
      <Sol x={540} y={1000} r={170} t={t} c="#FFD9A0" />
      <Morros y={1020} c="#9E7AA8" amp={90} per={800} ph={1.1} />
      <Morros y={1090} c="#C88E6A" amp={70} per={650} ph={0.3} />
      <path d="M-50,1180 C300,1130 700,1170 1130,1140 L1130,1920 L-50,1920 Z" fill="#7E8A4A" />
      {[150, 330, 870].map((ax, i) => <Araucaria key={i} x={ax} y={1150} s={0.55} c="#4E5A3A" />)}
      <g opacity={0.9}><Cavaleiro x={x} y={1170} t={t} s={0.45} galope={0.5} vel={5} /></g>
      {/* textura de papel de aquarela */}
      <rect width={1080} height={1920} fill="#FFF4E0" opacity={0.08 + 0.12 * q} />
      <Moldura k={easeOut(q)} />
    </Svg>
  );
};

/* 3 · "Um flete troteando alerta / Bufa e se nega pra os lados" */
const Flete: C = ({ t }) => {
  const nega = t >= L(5) + 0.3 ? Math.sin(clamp((t - L(5) - 0.3) / 1.6) * Math.PI) : 0;
  const x = lerp(300, 620, clamp((t - L(4)) / 5));
  return (
    <Svg>
      <Fundo t={t} id="c3" a="#6A4A8A" b="#FFB37A" sol={[180, 860, 110]} />
      <Chao c="#8DA24A" y={1120} />
      <path d="M-50,1330 C300,1260 700,1300 1130,1250 L1130,1400 C700,1440 300,1400 -50,1450 Z" fill="#D9A86A" stroke="#B88848" strokeWidth={5} />
      <Cavaleiro x={x - nega * 90} y={G + 100} t={t} s={1.05} galope={nega > 0.1 ? 0.2 : 0.8} vel={nega > 0.1 ? 3 : 7} rot={-18 * nega} cara={nega > 0.2 ? 'espanto' : 'sorri'} />
      {[80, 520, 980].map((tx, i) => <Tufo key={i} x={tx} y={1420} t={t} s={1.3} c="#6A8A34" />)}
    </Svg>
  );
};

/* 4 · "Apeia na cruz da estrada / E o seu olhar se enfumaça" · 5 · "Saca o sombreiro em silêncio / Por respeito à sua raça" */
const Cruzeiro: C = ({ t }) => {
  const enfuma = clamp((t - L(7)) / 1.5);
  const tira = t >= L(8) + 0.3;
  return (
    <Svg>
      <Fundo t={t} id="c4" a="#3E2E5E" b="#F29A6A" sol={[880, 1000, 120]} nuvens={false} tom="#A8784A" />
      <Chao c="#7E8A44" y={1120} />
      <path d="M-50,1300 C300,1240 700,1280 1130,1230 L1130,1370 C700,1410 300,1370 -50,1420 Z" fill="#C9985E" stroke="#A8783E" strokeWidth={5} />
      <CavaloC x={170} y={G + 70} t={t} s={1.1} cor="#7A4A26" arreio galope={0} cabeca={tira ? 0.8 : 0.2} />
      <Cruz x={820} y={G + 60} t={t} />
      <g transform={`translate(560,${G + 110})`}>
        <Boneco t={t} look={LAURO_C} s={1.0} pose={tira ? 'peito' : 'normal'} chapeuMao={tira} inclina={tira ? 14 : 6} cara={t >= L(7) ? 'triste' : 'sorri'} />
      </g>
      <g transform={`translate(380,${G + 190})`}><CuscoC t={t} s={0.8} /></g>
      {/* o olhar se enfumaça: névoa suave */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={540 + Math.sin(t * 0.4 + i) * 200} cy={1180 - i * 70} rx={520} ry={60} fill="#fff" opacity={0.12 * enfuma} />)}
      <rect width={1080} height={1920} fill="#3A2A5A" opacity={tira ? 0.12 : 0} />
    </Svg>
  );
};

/* 6 · refrão: "Lá vem o Rio Grande à cavalo / Entrando no Bororé" (galope pela coxilha, com a bandeira e o bando) */
const Galope: C = ({ t, a }) => {
  const lt = t - a;
  const cam = lt * 230;
  return (
    <Svg>
      <Fundo t={t} id="c6" a="#4F7FD0" b="#FFC890" sol={[860, 700, 100]} />
      <g transform={`translate(${-cam * 0.2},0)`}>{[100, 500, 900, 1300, 1700].map((ax, i) => <Araucaria key={i} x={ax} y={1080} s={0.6} c="#3E6A3A" />)}</g>
      <Chao c="#7FA846" y={1120} />
      <g transform={`translate(${-(cam % 300)},0)`}>{Array.from({ length: 6 }).map((_, i) => <Tufo key={i} x={i * 300} y={1400} t={t} s={1.3} c="#5E8A34" />)}</g>
      <Bando t={t} desde={a + 0.5} y={500} n={7} />
      <g transform={`translate(${300 + Math.sin(lt * 0.8) * 40},0)`}>
        <g transform={`translate(-260,${G + 200})`}><CuscoC t={t} fase={t * 12} trote={1} s={0.85} /></g>
        <Cavaleiro x={0} y={G + 120} t={t} s={1.0} galope={1} vel={9} cara="canta" bandeira />
      </g>
      <g transform={`translate(${880 - (cam % 1400)},0)`}><rect x={-20} y={G - 30} width={40} height={0} /></g>
    </Svg>
  );
};

/* 7 · "Lá vem o Rio Grande à cavalo / Que bonito que ele é": chega na porteira do Bororé; a turma recebe */
const Porteira: C = ({ t, a }) => {
  const chega = easeOut(clamp((t - a) / 4.5));
  const bonito = L(13);
  return (
    <Svg>
      <Fundo t={t} id="c7" a="#5A6FC0" b="#FFC890" sol={[200, 760, 100]} />
      <Chao c="#7FA846" y={1120} />
      {/* porteira com a placa */}
      <g transform="translate(760,1220)">
        <rect x={-210} y={-560} width={30} height={560} fill="#8A6038" stroke={OL} strokeWidth={6} />
        <rect x={180} y={-560} width={30} height={560} fill="#8A6038" stroke={OL} strokeWidth={6} />
        <rect x={-230} y={-640} width={460} height={90} rx={12} fill="#A8703E" stroke={OL} strokeWidth={7} />
        <text x={0} y={-580} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#FFF4DC" stroke={OL} strokeWidth={8} paintOrder="stroke">BORORÉ</text>
      </g>
      <Brotam t={t} desde={bonito - 0.2} y0={1240} y1={1380} />
      <g transform={`translate(750,${G + 60})`}><Boneco t={t} beat={beatN(t)} look={PIA_C} s={0.95} pose="bracos" cara="canta" flip /></g>
      <g transform={`translate(930,${G + 80})`}><Boneco t={t + 0.3} beat={beatN(t)} look={GURIA_C} s={0.95} pose="bracos" cara="canta" flip /></g>
      <Cavaleiro x={lerp(-260, 210, chega)} y={G + 120} t={t} s={1.0} galope={chega < 1 ? 0.6 : 0} vel={6} aceno={t > bonito - 0.6 ? 1 : 0} cara="ri" />
      <g transform={`translate(${lerp(-480, 40, chega)},${G + 200})`}><CuscoC t={t} fase={t * 10} trote={chega < 1 ? 1 : 0} s={0.85} pula={t > bonito ? Math.abs(Math.sin(t * 6)) * 30 : 0} /></g>
      <Coracoes t={t} x={760} y={760} n={5} desde={bonito} />
    </Svg>
  );
};

const ROT: [number, C][] = [[0, Chegada], [L(2) - 0.35, Aquarela], [L(4) - 0.35, Flete], [TL.emenda - 0.1, Cruzeiro], [L(10) - 0.4, Galope], [L(12) - 0.4, Porteira]];
const CAMS: [number, number, number, number][] = [[1.0, 1.12, 40, -40], [1.02, 1.1, 0, 30], [1.0, 1.12, 0, 0], [1.04, 1.16, -30, 20], [1.06, 1.06, 0, 0], [1.02, 1.12, 20, 0]];
const XF = 0.35;
const render = (k: number, t: number) => {
  const [a, Comp] = ROT[k];
  const d = (ROT[k + 1]?.[0] ?? DURATION_M02) - a;
  const [z0, z1, y0, y1] = CAMS[k];
  const e = easeInOut(clamp((t - a) / d));
  // no "Chapéu grande" a câmera fecha no chapéu do Lauro
  const zc = k === 0 ? 0.18 * Math.sin(clamp((t - 0.6) / 3.2) * Math.PI) : 0;
  const z = z0 + (z1 - z0) * e + zc;
  return <AbsoluteFill style={{ transform: `translate(0,${y0 + (y1 - y0) * e + zc * 500}px) scale(${z})`, transformOrigin: k === 0 ? '50% 40%' : '50% 55%' }}><Comp t={t} a={a} d={d} /></AbsoluteFill>;
};

/* letra em pedaços curtos (até 4 palavras), palavra cantada em amarelo */
const PED: W[][] = (() => { const o: W[][] = []; for (const l of LIN) { const n = Math.ceil(l.w.length / 4), tam = Math.ceil(l.w.length / n); for (let i = 0; i < l.w.length; i += tam) o.push(l.w.slice(i, i + tam)); } return o; })();
const Letra: React.FC<{ t: number }> = ({ t }) => {
  if (t > FIM - 0.2) return null;
  let k = -1; for (let i = 0; i < PED.length; i++) if (t >= PED[i][0].s - 0.2) k = i;
  if (k < 0) return null;
  const p = PED[k], fim = Math.min(PED[k + 1]?.[0].s ?? 999, p[p.length - 1].s + 2.4) - 0.2;
  if (t > fim) return null;
  const o = Math.min(clamp((t - (p[0].s - 0.2)) / 0.15), clamp((fim + 0.15 - t) / 0.15));
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, height: 300, background: 'linear-gradient(180deg, rgba(0,0,0,0), rgba(0,0,0,.45) 40%, rgba(0,0,0,.45))', opacity: o }} />
      <div style={{ position: 'absolute', left: 40, right: 40, top: 1510, textAlign: 'center', opacity: o, transform: `translateY(${(1 - o) * 20}px)`, fontFamily: FONT, fontWeight: 900, fontSize: 64, lineHeight: 1.15, WebkitTextStroke: '11px #2B1D14', paintOrder: 'stroke fill' }}>
        {p.map((w, j) => <span key={j} style={{ display: 'inline-block', margin: '0 12px', color: t >= w.s ? MUST : '#fff', transform: `scale(${t >= w.s && t < w.s + 0.22 ? 1.1 : 1})` }}>{w.w}</span>)}
      </div>
    </>
  );
};

export const Musica02: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = 0; while (i + 1 < ROT.length && ROT[i + 1][0] <= t) i++;
  const k = clamp((t - ROT[i][0]) / XF);
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {i > 0 && k < 1 && <AbsoluteFill>{render(i - 1, t)}</AbsoluteFill>}
      <AbsoluteFill style={{ opacity: i === 0 ? 1 : k }}>{render(i, t)}</AbsoluteFill>
      <HUD num="MÚSICA" cat="🎵 BAH, QUE MÚSICA!" />
      {/* abertura: nome da música + o pedido de quem escolheu */}
      {t < 5.6 && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', opacity: clamp((5.6 - t) / 0.4), fontFamily: FONT, fontWeight: 900 }}>
          <div style={{ fontSize: 96, lineHeight: 0.98, color: '#fff', WebkitTextStroke: '16px #2B1D14', paintOrder: 'stroke fill', transform: `rotate(-2deg) scale(${pop(t, 0.05, 0.35)})` }}>ENTRANDO NO<br /><span style={{ color: MUST }}>BORORÉ</span></div>
          <div style={{ marginTop: 14, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '7px #2B1D14', paintOrder: 'stroke fill', opacity: clamp((t - 0.6) / 0.3) }}>🎵 Grupo Quero Quero</div>
        </div>
      )}
      {t > 5.7 && t < 9.4 && (
        <div style={{ position: 'absolute', left: 60, right: 60, top: 250, opacity: Math.min(clamp((t - 5.7) / 0.25), clamp((9.4 - t) / 0.3)), transform: `scale(${pop(t, 5.7, 0.3) * 0.92}) rotate(-1.5deg)` }}>
          <div style={{ textAlign: 'center', marginBottom: 10 }}><span style={{ background: MUST, color: '#2B1D14', border: '5px solid #2B1D14', borderRadius: 30, padding: '6px 22px', fontFamily: FONT, fontWeight: 900, fontSize: 36 }}>🎵 PEDIDO DA @ivandasilva_batista</span></div>
          <div style={{ borderRadius: 26, overflow: 'hidden', border: '5px solid #2B1D14', boxShadow: '7px 8px 0 #2B1D14' }}><Img src={staticFile('img/stories/pedido_m02/ivanda.png')} style={{ width: '100%', display: 'block' }} /></div>
        </div>
      )}
      <Onom t={t} at={L(5) + 0.3} dur={1.3} x={540} y={420} txt="BUFF!" c="#fff" size={120} />
      {t > L(13) - 0.1 && t < FIM && <Onom t={t} at={L(13) + 0.2} dur={FIM - L(13)} x={540} y={300} txt="QUE BONITO!" c={MUST} size={100} />}
      <Letra t={t} />
      {t >= FIM && (
        <div style={{ position: 'absolute', left: 50, right: 50, top: 360, textAlign: 'center', transform: `scale(${pop(t, FIM, 0.3)}) rotate(-2deg)` }}>
          <div style={{ display: 'inline-block', background: 'rgba(43,29,20,.92)', borderRadius: 34, padding: '26px 36px', border: `6px solid ${MUST}`, fontFamily: FONT, fontWeight: 900, color: '#fff', lineHeight: 1.12 }}>
            <div style={{ fontSize: 58, color: MUST }}>COMENTA 👇</div>
            <div style={{ fontSize: 50 }}>QUAL MÚSICA TU QUER</div>
            <div style={{ fontSize: 50 }}>VER ANIMADA?</div>
          </div>
        </div>
      )}
      <Audio src={staticFile('audio/m02_musica.mp3')} />
      <Sequence from={Math.round((FIM + 0.15) * FPS)} durationInFrames={Math.round(5 * FPS)} layout="none"><Audio src={staticFile('audio/m01_fala_lauro.mp3')} volume={1} /></Sequence>
      <Sequence from={Math.round((L(5) + 0.25) * FPS)} durationInFrames={Math.round(2 * FPS)} layout="none"><Audio src={staticFile('sfx/boing.wav')} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};
void Bando; void Brotam;

/* capa do Reels: o Lauro a galope com a bandeira (cena do refrão) + título grande */
export const CapaM02: React.FC = () => {
  const t = L(10) + 2.2;
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <AbsoluteFill style={{ transform: 'translate(-40px,170px) scale(1.15)', transformOrigin: '40% 65%' }}><Galope t={t} a={L(10) - 0.4} d={8} /></AbsoluteFill>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,12,40,.75) 0%, rgba(20,12,40,.2) 34%, rgba(0,0,0,0) 50%, rgba(0,0,0,0) 72%, rgba(20,12,8,.7) 100%)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ background: MUST, color: '#2B1D14', border: '6px solid #2B1D14', borderRadius: 40, padding: '8px 28px', fontSize: 44 }}>🎵 BAH, QUE MÚSICA!</span>
        <div style={{ marginTop: 40, fontSize: 128, lineHeight: 0.95, color: '#fff', WebkitTextStroke: '20px #2B1D14', paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 40px rgba(255,190,60,.6)' }}>ENTRANDO NO<br /><span style={{ color: MUST }}>BORORÉ</span></div>
        <div style={{ marginTop: 22, fontSize: 40, color: '#FFF4DC', WebkitTextStroke: '8px #2B1D14', paintOrder: 'stroke fill' }}>Grupo Quero Quero</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', fontFamily: FONT, fontWeight: 900 }}>
        <span style={{ display: 'inline-block', background: 'rgba(43,29,20,.9)', border: `5px solid ${MUST}`, borderRadius: 28, padding: '14px 28px', fontSize: 40, color: '#fff' }}>A MÚSICA GAÚCHA <span style={{ color: MUST }}>ANIMADA</span></span>
        <div style={{ marginTop: 18, fontSize: 32, color: '#FFF4DC', WebkitTextStroke: '6px #2B1D14', paintOrder: 'stroke fill' }}>🙌 pedido da @ivandasilva_batista</div>
      </div>
    </AbsoluteFill>
  );
};
