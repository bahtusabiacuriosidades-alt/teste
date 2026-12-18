import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { Lauro, LauroDefs } from './chars/Lauro';
import { Pia, PiaDefs } from './chars/Pia';
import { Guria, GuriaDefs } from './chars/Guria';
import { CuscoSit, CuscoDefs } from './chars/Others';
import { GalpaoBG, CuiaIcon } from './scenes/Mate';
import { SeloCusco } from './ui/Overlays';
import { MUST } from './lib';

/* "Causos do Lauro" · HQ em carrossel (1080×1350, Instagram e TikTok).
 * Episódio #01: A cuia do Lauro (honestidade). Um Still por slide: Causos01_1 … Causos01_7. */
export const CW = 1080, CH = 1350;
export const VERDE = '#2F6B3A', TERRA = '#A63A2B', GELO = '#F2EEE6', INK = '#1E1B18';
export const EMOJI = '"Noto Color Emoji", sans-serif';
const TOTAL = 7;

/* --------------------------- peças da HQ --------------------------- */
export const Paper: React.FC = () => (
  <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
        <circle cx="11" cy="11" r="3" fill="rgba(166,58,43,.10)" />
      </pattern>
    </defs>
    <rect width={CW} height={CH} fill={GELO} />
    <rect width={CW} height={CH} fill="url(#dots)" />
  </svg>
);

const TopBar: React.FC<{ n: number }> = ({ n }) => (
  <div style={{ position: 'absolute', left: 40, right: 40, top: 26, height: 64, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: 'Montserrat', fontWeight: 900, color: INK }}>
    <div style={{ background: MUST, border: `5px solid ${INK}`, borderRadius: 14, padding: '6px 18px', fontSize: 30, letterSpacing: 1 }}>
      <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #01
    </div>
    <div style={{ background: INK, color: GELO, borderRadius: 30, padding: '8px 20px', fontSize: 28 }}>{n}/{TOTAL}</div>
  </div>
);

/** Quadro da HQ com cena SVG (coordenadas do galpão 1080×1920, recortado). */
const Panel: React.FC<{ children: React.ReactNode; top?: number; bottom?: number; vb?: string; tilt?: number }> = ({ children, top = 110, bottom = 40, vb = '0 430 1080 1270', tilt = 0 }) => (
  <div style={{ position: 'absolute', left: 40, right: 40, top, bottom, border: `9px solid ${INK}`, borderRadius: 20, overflow: 'hidden', background: '#5E3B20', transform: `rotate(${tilt}deg)`, boxShadow: `12px 14px 0 ${INK}` }}>
    <svg width="100%" height="100%" viewBox={vb} preserveAspectRatio="xMidYMax slice">
      <LauroDefs /><PiaDefs /><GuriaDefs /><CuscoDefs />
      {children}
    </svg>
  </div>
);

/** Balão de fala. (x,y) = canto superior esquerdo; o rabinho aponta para (tx,ty), em px do slide. */
const Balloon: React.FC<{ x: number; y: number; w: number; tx: number; ty: number; size?: number; children: React.ReactNode; shout?: boolean; color?: string }> = ({ x, y, w, tx, ty, size = 40, children, shout, color = '#fff' }) => (
  <>
    <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      <path d={`M${x + w * 0.38},${y + 40} L${tx},${ty} L${x + w * 0.58},${y + 40} Z`} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </svg>
    <div style={{ position: 'absolute', left: x, top: y, width: w, background: color, border: `6px solid ${INK}`, borderRadius: shout ? 18 : 60, padding: '22px 30px', fontFamily: 'Montserrat', fontWeight: 800, fontSize: size, lineHeight: 1.18, color: INK, textAlign: 'center', boxShadow: `6px 7px 0 ${INK}` }}>
      {children}
    </div>
  </>
);

/** Recordatório (caixa de narração) amarelo-mostarda. */
export const Caption: React.FC<{ x: number; y: number; w?: number; children: React.ReactNode; bg?: string; fg?: string; size?: number }> = ({ x, y, w, children, bg = MUST, fg = INK, size = 32 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, background: bg, color: fg, border: `6px solid ${INK}`, padding: '12px 22px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, letterSpacing: 0.5, boxShadow: `6px 7px 0 ${INK}`, textTransform: 'uppercase' }}>
    {children}
  </div>
);

/** Onomatopeia grande com contorno. */
export const Sfx: React.FC<{ text: string; x: number; y: number; size: number; rot?: number; fill?: string }> = ({ text, x, y, size, rot = -8, fill = MUST }) => (
  <div style={{ position: 'absolute', left: x, top: y, transform: `rotate(${rot}deg)`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color: fill, WebkitTextStroke: `14px ${INK}`, paintOrder: 'stroke fill', letterSpacing: -2, textShadow: `8px 9px 0 ${INK}`, whiteSpace: 'nowrap' }}>
    {text}
  </div>
);

export const Swipe: React.FC<{ text?: string }> = ({ text = 'ARRASTA PRO LADO' }) => (
  <div style={{ position: 'absolute', right: 70, bottom: 62, background: INK, color: GELO, borderRadius: 40, padding: '12px 26px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 28 }}>
    {text} ➜
  </div>
);

/* --------------------------- objetos da cena --------------------------- */
const Banco: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-190} y={-200} width={380} height={44} rx={8} fill="#6B4226" stroke="#2A1A0E" strokeWidth={6} />
    <rect x={-170} y={-160} width={34} height={160} fill="#4A2E18" stroke="#2A1A0E" strokeWidth={5} />
    <rect x={136} y={-160} width={34} height={160} fill="#4A2E18" stroke="#2A1A0E" strokeWidth={5} />
  </g>
);

/** Cuia rachada em pedaços no chão. */
const CuiaQuebrada: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 0.55 }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <g transform="translate(-70,0) rotate(-24)"><g clipPath="url(#metadeE)"><CuiaIcon /></g></g>
    <g transform="translate(80,20) rotate(30)"><g clipPath="url(#metadeD)"><CuiaIcon /></g></g>
    <defs>
      <clipPath id="metadeE"><path d="M-200,-400 L10,-400 L-20,-60 L30,40 L-10,300 L-200,300 Z" /></clipPath>
      <clipPath id="metadeD"><path d="M10,-400 L200,-400 L200,300 L-10,300 L30,40 L-20,-60 Z" /></clipPath>
    </defs>
    {/* erva espalhada */}
    {[[-210, 230], [-150, 260], [0, 250], [120, 270], [220, 240], [-60, 280]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={34} ry={10} fill="#6E8B3D" />)}
  </g>
);

/** Cusco sentado com a cuia na boca. */
const CuscoComCuia: React.FC<{ t: number; tilt?: number }> = ({ t, tilt = -8 }) => (
  <g>
    <CuscoSit t={t} chew={false} tiltHead={tilt} />
    <g transform={`rotate(${tilt} 0 -320) translate(10,-250) rotate(18) scale(0.42)`}><CuiaIcon /></g>
  </g>
);

const Gota: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <path transform={`translate(${x},${y}) scale(${s})`} d="M0,-40 C14,-14 24,0 24,14 A24,24 0 0 1 -24,14 C-24,0 -14,-14 0,-40 Z" fill="#9FD3EE" stroke={INK} strokeWidth={5} />
);

/* --------------------------- slides --------------------------- */
const S1: React.FC = () => (
  <>
    <Panel top={40} bottom={40} vb="0 560 1080 1140">
      <GalpaoBG door={0.4} />
      <g transform="translate(300,1690) scale(0.55)"><Pia t={0.4} talk={1} expr="shock" arms="cheer" gaze={1} /></g>
      <g transform="translate(790,1690) scale(0.95)"><CuscoComCuia t={0.3} /></g>
    </Panel>
    <div style={{ position: 'absolute', left: 70, top: 78, right: 70, fontFamily: 'Montserrat', fontWeight: 900, color: INK }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '8px 20px', fontSize: 34, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #01
      </div>
    </div>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 170, textAlign: 'center' }}>
      <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 132, lineHeight: 0.95, color: GELO, WebkitTextStroke: `20px ${INK}`, paintOrder: 'stroke fill', textShadow: `10px 12px 0 ${INK}`, transform: 'rotate(-3deg)' }}>
        A CUIA<br /><span style={{ color: MUST, whiteSpace: 'nowrap' }}>DO LAURO</span>
      </div>
    </div>
    <Balloon x={480} y={480} w={430} tx={360} ty={700} size={44} shout>BAH, CUSCO!<br />LARGA ISSO!</Balloon>
    <Swipe />
  </>
);

const S2: React.FC = () => (
  <>
    <TopBar n={2} />
    <Panel>
      <GalpaoBG />
      <Banco x={330} y={1690} />
      <g transform="translate(360,1700) scale(1.25)"><CuiaQuebrada x={0} y={-40} /></g>
      <g transform="translate(800,1690) scale(0.95)"><CuscoSit t={0.3} chew={false} tiltHead={16} /></g>
    </Panel>
    <Caption x={80} y={150} w={620}>No galpão do tio Lauro…</Caption>
    <Sfx text="CRAAACK!" x={150} y={420} size={150} rot={-10} />
    <Balloon x={560} y={660} w={420} tx={790} ty={930} size={38}><span style={{ fontFamily: EMOJI }}>😇</span> <i>(cara de santo)</i></Balloon>
    <Swipe />
  </>
);

const S3: React.FC = () => (
  <>
    <TopBar n={3} />
    <Panel>
      <GalpaoBG />
      <g transform="translate(240,1690) scale(0.75)"><CuiaQuebrada x={0} y={-30} /></g>
      <g transform="translate(470,1690) scale(0.72)"><Pia t={1.1} talk={0.6} expr="smug" arms="shrug" gaze={1} /></g>
      <g transform="translate(860,1690) scale(0.9)"><CuscoSit t={0.3} chew={false} tiltHead={-14} paw={1} /></g>
      <Gota x={620} y={900} s={1.2} />
    </Panel>
    <Balloon x={70} y={150} w={620} tx={460} ty={560} size={40}>Shhh! Se o tio perguntar…<br /><b style={{ color: TERRA }}>FOI O GATO</b>, tá?</Balloon>
    <Caption x={70} y={600} w={360} size={28} bg={GELO}>O Cusco não gostou nada da ideia…</Caption>
    <Swipe />
  </>
);

const S4: React.FC = () => (
  <>
    <TopBar n={4} />
    <Panel>
      <GalpaoBG door={0.8} />
      <g transform="translate(250,1690) scale(-0.72,0.72)"><Pia t={2.0} talk={0} expr="pout" arms="down" gaze={-1} /></g>
      <g transform="translate(720,1690) scale(0.72)"><Guria t={1.3} talk={0.8} expr="smug" arms="hips" gaze={-1} /></g>
      <g transform="translate(960,1690) scale(0.62)"><CuscoSit t={0.9} chew={false} tiltHead={10} /></g>
    </Panel>
    <Balloon x={380} y={150} w={620} tx={720} ty={520} size={42}><b style={{ color: TERRA }}>CAPAZ</b> que tu vai mentir pro tio, guri?!</Balloon>
    <Swipe />
  </>
);

const S5: React.FC = () => (
  <>
    <TopBar n={5} />
    <Panel>
      <GalpaoBG door={1} />
      <g transform="translate(250,1690) scale(0.52)"><Lauro t={0.6} talk={0.5} expr="squint" arm="down" /></g>
      <g transform="translate(650,1690) scale(-0.62,0.62)"><Pia t={2.4} talk={1} expr="talk" arms="down" gaze={-1} /></g>
      <g transform="translate(910,1690) scale(-0.6,0.6)"><Guria t={0.4} talk={0} expr="smile" arms="down" gaze={-1} /></g>
    </Panel>
    <Balloon x={60} y={130} w={400} tx={250} ty={420} size={38}>Que barulho foi esse, tchê?</Balloon>
    <Balloon x={480} y={300} w={530} tx={650} ty={620} size={36}>Fui eu, tio. Deixei a cuia no banco e o Cusco derrubou. <b>Desculpa!</b></Balloon>
    <Swipe />
  </>
);

const S6: React.FC = () => (
  <>
    <TopBar n={6} />
    <Panel>
      <GalpaoBG door={1} />
      <g transform="translate(250,1690) scale(0.52)"><Lauro t={1.4} talk={0.9} expr="laugh" arm="thumbsUp" /></g>
      <g transform="translate(720,1690) scale(-0.62,0.62)"><Pia t={0.8} talk={0} expr="smile" arms="down" gaze={-1} /></g>
      <g transform="translate(900,1690) scale(0.66)"><CuscoSit t={0.12} chew={false} tiltHead={-6} /></g>
    </Panel>
    <Balloon x={60} y={140} w={960} tx={260} ty={430} size={38}><b style={{ color: TERRA }}>Barbaridade!</b> Aquela cuia véia já tava pedindo aposentadoria. Mas contar a verdade, guri… <b>isso vale mais que qualquer cuia!</b></Balloon>
    <Sfx text="HA HA HA!" x={470} y={470} size={84} rot={8} fill={GELO} />
    <Swipe />
  </>
);

const S7: React.FC = () => (
  <>
    <TopBar n={7} />
    <div style={{ position: 'absolute', left: 40, right: 40, top: 110, bottom: 40, background: VERDE, border: `9px solid ${INK}`, borderRadius: 20, boxShadow: `12px 14px 0 ${INK}` }} />
    <div style={{ position: 'absolute', left: 90, right: 90, top: 160, textAlign: 'center', fontFamily: 'Montserrat', color: GELO }}>
      <div style={{ display: 'inline-block', background: MUST, color: INK, border: `6px solid ${INK}`, padding: '8px 24px', fontWeight: 900, fontSize: 34, boxShadow: `6px 7px 0 ${INK}` }}>A LIÇÃO DO CAUSO</div>
      <div style={{ marginTop: 44, fontWeight: 900, fontSize: 76, lineHeight: 1.06, WebkitTextStroke: `12px ${INK}`, paintOrder: 'stroke fill', textShadow: `7px 8px 0 ${INK}` }}>
        “VERDADE DITA<br />DE <span style={{ color: MUST }}>VEREDA</span><br />NÃO VIRA ENCRENCA GRANDE.”
      </div>
      <div style={{ marginTop: 26, fontWeight: 700, fontSize: 30, opacity: 0.95 }}>(de vereda = na hora, ligeirinho)</div>
    </div>
    <SeloCusco t={0.8} at={0} num="#01" tema="HONESTIDADE" size={400} cx={300} cy={1010} dur={10} />
    <div style={{ position: 'absolute', left: 520, right: 80, top: 850, fontFamily: 'Montserrat', fontWeight: 900, color: INK }}>
      <div style={{ background: GELO, border: `6px solid ${INK}`, borderRadius: 30, padding: '22px 26px', fontSize: 34, lineHeight: 1.2, boxShadow: `6px 7px 0 ${INK}` }}>
        E tu, já contou a verdade mesmo com medo? <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
      <div style={{ marginTop: 26, background: MUST, border: `6px solid ${INK}`, borderRadius: 30, padding: '16px 22px', fontSize: 28, lineHeight: 1.2, boxShadow: `6px 7px 0 ${INK}` }}>
        SEGUE PRA MAIS CAUSOS!
      </div>
    </div>
  </>
);

/* Capa com o quadro renderizado em 3D (tools/hq_cena.py capa → public/img/hq/capa3d.png). */
export const Capa3D: React.FC<{ img?: string; balloon?: [number, number, number, number]; titleTop?: number }> = ({ img = 'img/hq/capa3d.png', balloon = [540, 200, 380, 390], titleTop = 975 }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <div style={{ position: 'absolute', left: 40, right: 40, top: 40, bottom: 40, border: `9px solid ${INK}`, borderRadius: 20, overflow: 'hidden', boxShadow: `12px 14px 0 ${INK}` }}>
      <Img src={staticFile(img)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%' }} />
    </div>
    <div style={{ position: 'absolute', left: 70, top: 72 }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '8px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 32, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #01
      </div>
    </div>
    <Balloon x={balloon[0]} y={balloon[1]} w={440} tx={balloon[2]} ty={balloon[3]} size={44} shout>BAH, CUSCO!<br />LARGA ISSO!</Balloon>
    <div style={{ position: 'absolute', left: 70, width: 660, top: titleTop, textAlign: 'left' }}>
      <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 100, lineHeight: 0.95, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `9px 11px 0 ${INK}`, transform: 'rotate(-3deg)' }}>
        A CUIA<br /><span style={{ color: MUST, whiteSpace: 'nowrap' }}>DO LAURO</span>
      </div>
    </div>
    <Swipe />
  </AbsoluteFill>
);

const SLIDES = [S1, S2, S3, S4, S5, S6, S7];

export const Causos01: React.FC<{ slide: number }> = ({ slide }) => {
  const S = SLIDES[slide - 1];
  return (
    <AbsoluteFill style={{ backgroundColor: GELO }}>
      <Paper />
      <S />
    </AbsoluteFill>
  );
};

/* ======================= Versão ilustrada (quadros do Gemini) =======================
 * Imagens em public/img/hq/c01/q1..q7.jpg (928×1152, já com moldura de HQ). Escala de cobertura 1080/928 ≈ 1,17. */
const Quadro: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; ep?: string }> = ({ n, children, swipe = true, ep = 'c01' }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Img src={staticFile(`img/hq/${ep}/q${n}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    {children}
    {swipe && <Swipe />}
  </AbsoluteFill>
);
/** Texto dentro de uma caixa em branco que já veio desenhada na imagem. */
const NaCaixa: React.FC<{ x: number; y: number; w: number; h: number; size: number; children: React.ReactNode; color?: string }> = ({ x, y, w, h, size, children, color = INK }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, lineHeight: 1.12, color, padding: '0 18px', boxSizing: 'border-box' }}>
    <div>{children}</div>
  </div>
);

/* Balão de HQ clássico (oval ou grito) com rabinho curvo terminando na boca de quem fala e sombra pontilhada.
 * cx, cy, rx, ry: elipse do balão (px do slide); tip: ponta do rabinho (perto da boca). */
export const Balao: React.FC<{ cx: number; cy: number; rx: number; ry: number; tip: [number, number]; size?: number; grito?: boolean; children: React.ReactNode; id: string }> = ({ cx, cy, rx, ry, tip, size = 34, grito = false, children, id }) => {
  const [tx, ty] = tip;
  const a = Math.atan2((ty - cy) / ry, (tx - cx) / rx);
  const P = (t: number, k = 1) => [cx + rx * k * Math.cos(t), cy + ry * k * Math.sin(t)];
  const half = grito ? 0.16 : 0.2;
  const [b1x, b1y] = P(a - half, 0.92), [b2x, b2y] = P(a + half, 0.92);
  // curva: o rabinho entorta um pouco para o lado (como nas HQs)
  const mx = (b1x + b2x) / 2, my = (b1y + b2y) / 2;
  const L = Math.hypot(tx - mx, ty - my), nx = -(ty - my) / L, ny = (tx - mx) / L;
  const bend = L * 0.22;
  const c1x = (b1x + tx) / 2 + nx * bend, c1y = (b1y + ty) / 2 + ny * bend;
  const c2x = (b2x + tx) / 2 + nx * bend * 0.6, c2y = (b2y + ty) / 2 + ny * bend * 0.6;
  const tail = `M${b1x},${b1y} Q${c1x},${c1y} ${tx},${ty} Q${c2x},${c2y} ${b2x},${b2y} Z`;
  let corpo: string;
  if (grito) {
    const n = 26; let d = '';
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const k = i % 2 ? 0.94 : 1.2 + 0.07 * Math.sin(i * 2.3);
      const [x, y] = P(t, k); d += `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)} `;
    }
    corpo = d + 'Z';
  } else {
    corpo = `M${cx - rx},${cy} a${rx},${ry} 0 1,0 ${2 * rx},0 a${rx},${ry} 0 1,0 ${-2 * rx},0 Z`;
  }
  const sh = 'translate(11,13)';
  return (
    <>
      <svg width={CW} height={CH} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <pattern id={`ht${id}`} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx="4.5" cy="4.5" r="2.6" fill={INK} />
          </pattern>
        </defs>
        <g transform={sh} opacity={0.85}><path d={corpo} fill={`url(#ht${id})`} /><path d={tail} fill={`url(#ht${id})`} /></g>
        <g stroke={INK} strokeWidth={7} strokeLinejoin="round" fill="#fff"><path d={corpo} /><path d={tail} /></g>
        <g fill="#fff"><path d={corpo} /><path d={tail} /></g>
      </svg>
      <div style={{ position: 'absolute', left: cx - rx * 0.78, top: cy - ry * 0.75, width: rx * 1.56, height: ry * 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: 'ComicNeue', fontWeight: 700, fontSize: size, lineHeight: 1.08, color: INK, textTransform: 'uppercase', letterSpacing: 0.5, WebkitTextStroke: `${Math.max(1, size / 26)}px ${INK}` }}>
        <div>{children}</div>
      </div>
    </>
  );
};

const G1: React.FC = () => (
  <Quadro n={1}>
    <div style={{ position: 'absolute', left: 64, top: 60 }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '8px 20px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 30, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #01
      </div>
    </div>
    <Balao id="1" cx={600} cy={300} rx={235} ry={120} tip={[352, 575]} size={48} grito>Bah, Cusco!<br />Larga isso!</Balao>
    <div style={{ position: 'absolute', left: 64, width: 700, top: 1060, textAlign: 'left' }}>
      <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 100, lineHeight: 0.95, color: GELO, WebkitTextStroke: `18px ${INK}`, paintOrder: 'stroke fill', textShadow: `9px 11px 0 ${INK}`, transform: 'rotate(-3deg)' }}>
        A CUIA<br /><span style={{ color: MUST, whiteSpace: 'nowrap' }}>DO LAURO</span>
      </div>
    </div>
  </Quadro>
);
const G2: React.FC = () => (
  <Quadro n={2}>
    <Caption x={300} y={84} w={480}>No galpão do tio Lauro…</Caption>
    <Sfx text="CRAAACK!" x={80} y={800} size={112} rot={-9} />
  </Quadro>
);
const G3: React.FC = () => (
  <Quadro n={3}>
    <Balao id="3" cx={650} cy={215} rx={300} ry={118} tip={[468, 468]} size={38}>Shhh! Se o tio perguntar…<br /><span style={{ color: TERRA }}>foi o gato</span>, tá?</Balao>
    <Caption x={700} y={390} w={320} size={24} bg={GELO}>O Cusco não gostou nada da ideia…</Caption>
  </Quadro>
);
const G4: React.FC = () => (
  <Quadro n={4} swipe={false}>
    <Balao id="4" cx={360} cy={290} rx={285} ry={120} tip={[392, 640]} size={40} grito><span style={{ color: TERRA }}>Capaz</span> que tu vai<br />mentir pro tio, guri?!</Balao>
  </Quadro>
);
const G5: React.FC = () => (
  <Quadro n={5} swipe={false}>
    <Caption x={590} y={76} w={410} size={26}>De repente, chega o tio Lauro…</Caption>
    <Balao id="5a" cx={265} cy={185} rx={205} ry={100} tip={[392, 430]} size={35}>Que barulho foi esse, tchê?</Balao>
    <Balao id="5b" cx={780} cy={360} rx={255} ry={130} tip={[668, 640]} size={31}>Fui eu, tio. Deixei a cuia no banco e o Cusco derrubou. Desculpa!</Balao>
  </Quadro>
);
const G6: React.FC = () => (
  <Quadro n={6}>
    <Sfx text="HA HA HA!" x={60} y={70} size={84} rot={-4} fill={GELO} />
    <Balao id="6" cx={680} cy={300} rx={350} ry={165} tip={[365, 425]} size={32}><span style={{ color: TERRA }}>Barbaridade!</span> Aquela cuia véia já tava pedindo aposentadoria. Mas contar a verdade, guri… isso vale mais que qualquer cuia!</Balao>
  </Quadro>
);
const G7: React.FC = () => (
  <Quadro n={7} swipe={false}>
    <NaCaixa x={80} y={82} w={916} h={118} size={40}>“VERDADE DITA DE <span style={{ color: '#B9860F' }}>VEREDA</span><br />NÃO VIRA ENCRENCA GRANDE.”</NaCaixa>
    <NaCaixa x={382} y={246} w={618} h={118} size={30}><span style={{ fontFamily: EMOJI }}>🐕</span> CARIMBADO PELO CUSCO<br /><span style={{ fontWeight: 700, fontSize: 22 }}>(de vereda = na hora, ligeirinho)</span></NaCaixa>
    <NaCaixa x={80} y={1176} w={640} h={88} size={27}>JÁ CONTOU A VERDADE COM MEDO?<br />COMENTA <span style={{ fontFamily: EMOJI }}>👇</span> E SEGUE PRA MAIS!</NaCaixa>
  </Quadro>
);
export const SLIDES_G = [G2, G3, G4, G5, G6, G7];
export const SLIDES_H = [G1, G2, G3, G4, G5, G6, G7];

/* ======================= Causos do Lauro #02 · O Gre-Nal do Piá ======================= */
const Selo02: React.FC = () => (
  <div style={{ position: 'absolute', left: 0, right: 0, top: 62, textAlign: 'center' }}>
    <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
      <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #02
    </div>
    <div style={{ marginTop: 14, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 84, lineHeight: 1, color: GELO, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: 'rotate(-2deg)' }}>
      O <span style={{ color: MUST }}>GRE-NAL</span> DO PIÁ
    </div>
  </div>
);
const E1: React.FC = () => (
  <Quadro ep="c02" n={1}>
    <Selo02 />
    <Balao id="e1a" cx={180} cy={470} rx={150} ry={92} tip={[385, 500]} size={28}>Domingo vocês vão levar de três!</Balao>
    <Balao id="e1b" cx={920} cy={410} rx={130} ry={78} tip={[770, 490]} size={32}>Quer apostar?</Balao>
  </Quadro>
);
const E2: React.FC = () => (
  <Quadro ep="c02" n={2}>
    <Balao id="e2a" cx={590} cy={150} rx={265} ry={92} tip={[470, 470]} size={29}>Quem perder varre o galpão uma semana inteira!</Balao>
    <Balao id="e2b" cx={170} cy={300} rx={150} ry={90} tip={[230, 420]} size={25}>Olha a palavra empenhada, hein…</Balao>
    <Caption x={56} y={62} w={250} size={19}>Os primos apostaram a faxina do galpão.</Caption>
    <Balao id="e2c" cx={870} cy={330} rx={125} ry={68} tip={[830, 470]} size={34} grito>Fechado!</Balao>
  </Quadro>
);
const E3: React.FC = () => (
  <Quadro ep="c02" n={3}>
    <Balao id="e3" cx={600} cy={215} rx={270} ry={105} tip={[610, 670]} size={46} grito>Gooooool<br />do Inter!</Balao>
    <Caption x={64} y={1120} w={560} size={22}>Domingo, no Gre-Nal… o Inter fez o gol e o Tavinho vibrou!</Caption>
  </Quadro>
);
const E4: React.FC = () => (
  <Quadro ep="c02" n={4}>
    <Balao id="e4" cx={290} cy={300} rx={235} ry={105} tip={[238, 615]} size={34}>Não valeu! O juiz era colorado!</Balao>
    <Caption x={545} y={62} w={470} size={21}>Pra não pagar a aposta, o Piá tentou sair de fininho…</Caption>
    <Caption x={600} y={1130} w={400} size={24} bg={GELO}>Mas o Cusco não deixou ele fugir!</Caption>
  </Quadro>
);
export const SLIDES_E2 = [E1, E2, E3, E4];

/* ======================= #02 versão bonita (imagens novas do Grok, dez/2026) =======================
 * q1 cobre o slide inteiro; q2..q6 vieram com uma faixa lisa no alto (recortada): a arte fica embaixo,
 * na largura toda, e os balões ficam no papel de cima. Altura da arte = 1080 × h/1264. */
const ALT: Record<number, number> = { 2: 1303, 3: 1216, 4: 1210, 5: 1212, 6: 1187 };
const topo = (n: number) => CH - Math.round((CW * ALT[n]) / 1264);
const QuadroB: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean }> = ({ n, children, swipe = true }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <Img src={staticFile(`img/hq/c02/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo(n), width: CW, height: CH - topo(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo(n) - 5, height: 10, background: INK }} />
    <div style={{ position: 'absolute', left: 24, top: 20, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 20, color: INK, opacity: 0.7 }}>
      <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #02 · {n}/7
    </div>
    {children}
    {swipe && <Swipe />}
  </AbsoluteFill>
);
const N1: React.FC = () => (
  <Quadro ep="c02" n={1}>
    <Selo02 />
    <Balao id="n1a" cx={185} cy={318} rx={170} ry={86} tip={[295, 430]} size={28}>Domingo vocês vão levar de três!</Balao>
    <Balao id="n1b" cx={890} cy={300} rx={150} ry={80} tip={[700, 470]} size={36}>Quer apostar?</Balao>
  </Quadro>
);
const N2: React.FC = () => {
  const o = topo(2);
  return (
    <QuadroB n={2}>
      <Balao id="n2a" cx={275} cy={140} rx={245} ry={96} tip={[320, 450]} size={29}>Quem perder varre o galpão uma semana inteira!</Balao>
      <Balao id="n2b" cx={800} cy={125} rx={220} ry={82} tip={[735, 322]} size={26}>Olha a palavra empenhada, hein…</Balao>
      <Balao id="n2c" cx={965} cy={o + 105} rx={98} ry={58} tip={[885, 470]} size={32} grito>Fechado!</Balao>
      <Caption x={40} y={1205} w={430} size={21}>Os primos apostaram a faxina do galpão.</Caption>
    </QuadroB>
  );
};
const N3: React.FC = () => {
  const o = topo(3);
  return (
    <QuadroB n={3}>
      <Balao id="n3" cx={420} cy={160} rx={340} ry={112} tip={[70, o + 30]} size={52} grito>Gooooool do Inter!</Balao>
      <Caption x={40} y={1215} w={600} size={21}>Domingo, no Gre-Nal… o rádio anunciou o gol do Inter e o Tavinho vibrou!</Caption>
    </QuadroB>
  );
};
const N4: React.FC = () => {
  const o = topo(4);
  return (
    <QuadroB n={4}>
      <Balao id="n4" cx={330} cy={175} rx={270} ry={100} tip={[230, 470]} size={34}>Não valeu! O juiz era colorado!</Balao>
      <Caption x={640} y={60} w={400} size={21}>Pra não pagar a aposta, o Piá tentou sair de fininho…</Caption>
      <Caption x={40} y={1215} w={480} size={22} bg={GELO}>Mas o Cusco não deixou ele fugir!</Caption>
    </QuadroB>
  );
};
const N5: React.FC = () => {
  const o = topo(5);
  return (
    <QuadroB n={5}>
      <Balao id="n5a" cx={235} cy={165} rx={200} ry={88} tip={[258, o + 105]} size={32}>Aposta é aposta, guri!</Balao>
      <Balao id="n5b" cx={760} cy={175} rx={300} ry={135} tip={[875, 350]} size={25}>Gaúcho de palavra não <span style={{ color: TERRA }}>refuga</span>, piá. Ganhar é bom… mas saber perder é pra quem é grande.</Balao>
    </QuadroB>
  );
};
const N6: React.FC = () => {
  const o = topo(6);
  return (
    <QuadroB n={6}>
      <Balao id="n6a" cx={820} cy={170} rx={240} ry={122} tip={[655, 600]} size={25}>Bora, que no próximo Gre-Nal quem ganha é tu!</Balao>
      <Balao id="n6b" cx={385} cy={160} rx={175} ry={80} tip={[470, 608]} size={30}>Vou cobrar, hein!</Balao>
      <Sfx text="ATCHIM!" x={720} y={o + 790} size={82} rot={-8} fill={GELO} />
    </QuadroB>
  );
};
/* quadro 7: a lição, sobre a arte do quadro 1 escurecida */
const N7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <Img src={staticFile('img/hq/c02/q1.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.38) saturate(0.8) blur(2px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> A LIÇÃO DO CAUSO · 7/7
      </div>
    </div>
    <div style={{ position: 'absolute', left: 60, right: 60, top: 190, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64, lineHeight: 1.02, color: GELO, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: 'rotate(-2deg)' }}>
      “PALAVRA DE GAÚCHO<br />NÃO SE <span style={{ color: MUST }}>REFUGA</span>.”
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 390, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>
      (refugar = voltar atrás, como cavalo que empaca)
    </div>
    <SeloCusco t={0} at={0} num="#02" tema="CAUSOS DO LAURO" size={420} cx={540} cy={760} still />
    <div style={{ position: 'absolute', left: 70, right: 70, top: 1080, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: GELO, border: `7px solid ${MUST}`, borderRadius: 30, padding: '18px 30px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, color: INK, lineHeight: 1.2 }}>
        Tu é gremista ou colorado?<br />COMENTA <span style={{ fontFamily: EMOJI }}>👇</span> <span style={{ fontSize: 28 }}>(com respeito, tchê!)</span>
      </div>
    </div>
  </AbsoluteFill>
);
export const SLIDES_E2B = [N1, N2, N3, N4, N5, N6, N7];

/* ======================= Causos do Lauro #03 · O "obrigado" da Guria (dez/2026) =======================
 * Imagens do Grok em public/img/hq/c03/q1..q6.jpg (1264 de largura, faixa lisa do alto já recortada).
 * A arte vai na largura toda, encostada embaixo; os balões ficam no papel de cima e na parede de madeira. */
const ALT3: Record<number, number> = { 1: 1435, 2: 1436, 3: 1438, 4: 1440, 5: 1441, 6: 1443 };
const topo3 = (n: number) => CH - Math.round((CW * ALT3[n]) / 1264);
const QuadroC: React.FC<{ n: number; children?: React.ReactNode; swipe?: boolean; tag?: boolean }> = ({ n, children, swipe = true, tag = true }) => (
  <AbsoluteFill style={{ backgroundColor: GELO }}>
    <Paper />
    <Img src={staticFile(`img/hq/c03/q${n}.jpg`)} style={{ position: 'absolute', left: 0, top: topo3(n), width: CW, height: CH - topo3(n), objectFit: 'cover' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: topo3(n) - 5, height: 10, background: INK }} />
    {tag && (
      <div style={{ position: 'absolute', left: 24, top: 20, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 20, color: INK, opacity: 0.7 }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #03 · {n}/7
      </div>
    )}
    {children}
    {swipe && <Swipe />}
  </AbsoluteFill>
);
const C1: React.FC = () => (
  <QuadroC n={1} tag={false}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 18, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> CAUSOS DO LAURO · #03
      </div>
    </div>
    <div style={{ position: 'absolute', left: 40, top: 108, width: 640, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 74, lineHeight: 1, color: GELO, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: 'rotate(-2deg)' }}>
      O <span style={{ color: MUST }}>“OBRIGADO”</span><br />DA GURIA
    </div>
    <Balao id="c1" cx={250} cy={400} rx={215} ry={80} tip={[175, 590]} size={29}>Hoje eu entro na roda de mate!</Balao>
  </QuadroC>
);
const C2: React.FC = () => (
  <QuadroC n={2}>
    <Caption x={600} y={60} w={430} size={22}>Quem ceva toma o primeiro mate…</Caption>
    <Balao id="c2" cx={300} cy={330} rx={250} ry={98} tip={[262, 590]} size={27}>Psiu! O primeiro é o mais amargo, ele toma pra gente!</Balao>
  </QuadroC>
);
const C3: React.FC = () => (
  <QuadroC n={3}>
    <Balao id="c3a" cx={245} cy={360} rx={190} ry={78} tip={[195, 600]} size={36}>Obrigada, tio!</Balao>
    <Balao id="c3b" cx={590} cy={230} rx={115} ry={62} tip={[790, 390]} size={38}>Hum…</Balao>
  </QuadroC>
);
const C4: React.FC = () => (
  <QuadroC n={4}>
    <Caption x={420} y={60} w={610} size={22}>A cuia deu a volta… e passou reto pela Guria.</Caption>
    <Balao id="c4" cx={210} cy={370} rx={130} ry={74} tip={[180, 600]} size={44} grito>Ué?!</Balao>
  </QuadroC>
);
const C5: React.FC = () => {
  const o = topo3(5);
  return (
    <QuadroC n={5}>
      <Balao id="c5a" cx={270} cy={250} rx={240} ry={100} tip={[185, 585]} size={30} grito>Tio! Por que tu não me deu mais?!</Balao>
      <Balao id="c5b" cx={600} cy={420} rx={150} ry={80} tip={[400, 590]} size={26}>Tu agradeceu, ué!</Balao>
      <Sfx text="HAHAHA" x={330} y={o + 800} size={62} rot={-10} fill={GELO} />
    </QuadroC>
  );
};
const C6: React.FC = () => {
  const o = topo3(6);
  return (
    <QuadroC n={6}>
      <Balao id="c6a" cx={660} cy={215} rx={320} ry={92} tip={[765, 400]} size={25}>Na roda de mate, prenda, <span style={{ color: TERRA }}>“obrigado”</span> quer dizer <span style={{ color: TERRA }}>“chega pra mim”</span>!</Balao>
      <Balao id="c6b" cx={175} cy={395} rx={160} ry={88} tip={[170, 575]} size={23}>Ahhh… então agora eu tomo até roncar!</Balao>
      <Sfx text="RONC!" x={520} y={o + 640} size={70} rot={-8} fill={MUST} />
    </QuadroC>
  );
};
/* quadro 7: a lição, sobre a arte do quadro 1 escurecida */
const C7: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: INK }}>
    <Img src={staticFile('img/hq/c03/q1.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.38) saturate(0.8) blur(2px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: MUST, border: `6px solid ${INK}`, padding: '6px 18px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 26, color: INK, boxShadow: `6px 7px 0 ${INK}` }}>
        <span style={{ fontFamily: EMOJI }}>🧉</span> A LIÇÃO DO CAUSO · 7/7
      </div>
    </div>
    <div style={{ position: 'absolute', left: 50, right: 50, top: 180, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 58, lineHeight: 1.04, color: GELO, WebkitTextStroke: `16px ${INK}`, paintOrder: 'stroke fill', textShadow: `8px 10px 0 ${INK}`, transform: 'rotate(-2deg)' }}>
      “NA RODA DE MATE,<br /><span style={{ color: MUST }}>OBRIGADO</span> QUER<br />DIZER <span style={{ color: MUST }}>CHEGA</span>.”
    </div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 430, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: GELO }}>
      (e toma até a cuia roncar antes de devolver)
    </div>
    <SeloCusco t={0} at={0} num="#03" tema="CAUSOS DO LAURO" size={400} cx={540} cy={790} still />
    <div style={{ position: 'absolute', left: 70, right: 70, top: 1090, textAlign: 'center' }}>
      <div style={{ display: 'inline-block', background: GELO, border: `7px solid ${MUST}`, borderRadius: 30, padding: '18px 30px', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 36, color: INK, lineHeight: 1.2 }}>
        Tu sabia dessa? Marca quem<br />sempre agradece o mate <span style={{ fontFamily: EMOJI }}>👇</span>
      </div>
    </div>
  </AbsoluteFill>
);
export const SLIDES_C3 = [C1, C2, C3, C4, C5, C6, C7];
