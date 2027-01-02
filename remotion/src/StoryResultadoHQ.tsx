import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';
import { MUST } from './lib';

/** Story com o resultado da votação do cap. 3 de Rumo ao Rodeio (12/12/2026).
 *  Números reais do print da enquete (🅰️ 22% × 🅱️ 78%). Áreas seguras: 250 px em cima, 300 px embaixo. */
const FONT = 'Montserrat, "Noto Color Emoji", sans-serif';
const COMIC = 'ComicNeue, Montserrat, "Noto Color Emoji", sans-serif';
const INK = '#1A1208';
const contorno = (px: number) => ({ WebkitTextStroke: `${px}px ${INK}`, paintOrder: 'stroke fill' as const });

const Barra: React.FC<{ top: number; letra: string; texto: string; pct: number; win?: boolean }> = ({ top, letra, texto, pct, win }) => (
  <div style={{ position: 'absolute', top, left: 70, right: 70, height: 92, borderRadius: 46, background: 'rgba(255,255,255,.92)', border: `5px solid ${win ? MUST : '#fff'}`, overflow: 'hidden', boxShadow: win ? `0 0 34px ${MUST}` : '0 8px 18px rgba(0,0,0,.35)', transform: win ? 'scale(1.04)' : undefined }}>
    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${pct}%`, background: win ? 'linear-gradient(90deg,#B8860B,#F2C14E)' : '#9E9E9E' }} />
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', padding: '0 26px', gap: 16, fontFamily: FONT, fontWeight: 900, color: INK }}>
      <div style={{ width: 58, height: 58, flex: 'none', borderRadius: 14, background: win ? '#C62828' : '#555', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>{letra}</div>
      <div style={{ flex: 1, fontSize: 29, lineHeight: 1.1 }}>{texto}</div>
      <div style={{ fontSize: 46 }}>{pct}%</div>
    </div>
  </div>
);

export const StoryResultadoHQ: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#3A2418 0%,#2A180F 100%)', overflow: 'hidden' }}>
    {/* fundo: a própria arte, desfocada */}
    <Img src={staticFile('img/hq/t1c03a/q2.jpg')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(28px) brightness(.45)' }} />

    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · RESULTADO DO CAP. 3
      </div>
    </div>
    <div style={{ position: 'absolute', top: 336, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02 }}>
      <div style={{ fontSize: 66, color: '#FFFFFF', ...contorno(13) }}>VOCÊS ESCOLHERAM:</div>
      <div style={{ fontSize: 104, color: '#FFE27A', ...contorno(20) }}>O PIÁ NA CHULA!</div>
    </div>

    {/* quadro da HQ */}
    <div style={{ position: 'absolute', top: 560, left: 90, width: 900, height: 660, border: `8px solid ${INK}`, borderRadius: 10, overflow: 'hidden', boxShadow: `12px 12px 0 ${INK}, 0 0 0 6px #fff`, transform: 'rotate(1.2deg)', background: '#fff' }}>
      <Img src={staticFile('img/hq/t1c03a/q2.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 38%' }} />
      <div style={{ position: 'absolute', right: 18, top: 18, background: '#fff', border: `5px solid ${INK}`, borderRadius: 26, padding: '8px 20px', fontFamily: COMIC, fontWeight: 700, fontSize: 36, color: INK }}>
        BENTO, ME AGUARDA! 😤
      </div>
    </div>

    <Barra top={1272} letra="A" texto="Dança só o pezinho com a Guria" pct={22} />
    <Barra top={1384} letra="B" texto="Se inscreve na chula contra o Bento" pct={78} win />

    <div style={{ position: 'absolute', top: 1510, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 26px', fontFamily: COMIC, fontWeight: 700, fontSize: 38, color: INK, transform: 'rotate(-1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        Capítulo 4: <b>“O VESTIDO”</b> 👗 vem aí!
      </div>
    </div>
  </AbsoluteFill>
);

/** Story com o resultado da votação do cap. 4 (14/12/2026): números reais do print (🅰️ 11% × 🅱️ 89%, 27 respostas),
 *  com 3 comentários recortados do print dos comentários (popups). */
const Coment: React.FC<{ src: string; top: number; left: number; rot: number; w?: number }> = ({ src, top, left, rot, w = 600 }) => (
  <div style={{ position: 'absolute', top, left, width: w, background: '#fff', borderRadius: 30, padding: '10px 14px', boxShadow: `8px 8px 0 ${INK}, 0 14px 30px rgba(0,0,0,.45)`, border: `5px solid ${INK}`, transform: `rotate(${rot}deg)` }}>
    <Img src={staticFile(src)} style={{ width: '100%', display: 'block' }} />
  </div>
);

export const StoryResultadoT1C4: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg,#3A2418 0%,#2A180F 100%)', overflow: 'hidden' }}>
    <Img src={staticFile('img/hq/t1c04b/q10.jpg')} style={{ position: 'absolute', inset: -60, width: 1200, height: 2040, objectFit: 'cover', filter: 'blur(28px) brightness(.45)' }} />

    <div style={{ position: 'absolute', top: 262, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: INK, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: 900, fontSize: 30, color: '#fff', border: '4px solid #fff', transform: 'rotate(-2deg)' }}>
        <span style={{ color: MUST }}>RUMO AO RODEIO 🤠</span> · RESULTADO DO CAP. 4
      </div>
    </div>
    <div style={{ position: 'absolute', top: 336, left: 0, right: 0, textAlign: 'center', transform: 'rotate(-2deg)', fontFamily: FONT, fontWeight: 900, lineHeight: 1.02 }}>
      <div style={{ fontSize: 66, color: '#FFFFFF', ...contorno(13) }}>VOCÊS ESCOLHERAM:</div>
      <div style={{ fontSize: 88, color: '#FFE27A', ...contorno(18) }}>COSTURAR COM</div>
      <div style={{ fontSize: 88, color: '#FFE27A', ...contorno(18) }}>A DONA COTA! 🧵</div>
    </div>

    <Barra top={640} letra="A" texto="Pede um vestido emprestado pra Bela" pct={11} />
    <Barra top={752} letra="B" texto="Costura tudo de novo com a Dona Cota" pct={89} win />
    <div style={{ position: 'absolute', top: 858, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: '#fff', opacity: 0.9 }}>27 votos · valeu, gauchada! 💛</div>

    {/* quadro da HQ */}
    <div style={{ position: 'absolute', top: 930, left: 130, width: 820, height: 580, border: `8px solid ${INK}`, borderRadius: 10, overflow: 'hidden', boxShadow: `12px 12px 0 ${INK}, 0 0 0 6px #fff`, transform: 'rotate(1.5deg)', background: '#fff' }}>
      <Img src={staticFile('img/hq/t1c04b/q10.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 40%' }} />
    </div>

    {/* comentários recortados */}
    <Coment src="img/stories/coment_c4/titia.png" top={975} left={30} rot={-4} w={440} />
    <Coment src="img/stories/coment_c4/manu.png" top={1170} left={360} rot={3} w={680} />
    <Coment src="img/stories/coment_c4/ray.png" top={1400} left={50} rot={-3} w={330} />

    <div style={{ position: 'absolute', top: 1560, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
      <div style={{ background: '#fff', border: `6px solid ${INK}`, borderRadius: 18, padding: '8px 26px', fontFamily: COMIC, fontWeight: 700, fontSize: 38, color: INK, transform: 'rotate(-1.5deg)', boxShadow: `7px 7px 0 ${INK}` }}>
        Capítulo 5 vem aí: <b>agulha na mão!</b> 🪡
      </div>
    </div>
  </AbsoluteFill>
);
