import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import './fonts';

/* Capa da série "Bah, que música!" (playlist do YouTube 16:9 e capa vertical 9:16) */
const F = 'Montserrat, "Noto Color Emoji", sans-serif';
const MUST = '#F2C14A', OL = '#1A1208';
const CAPAS = ['musica04', 'musica03', 'musica02', 'musica01'];
const Nota: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontSize: s, transform: `rotate(${r}deg)`, color: MUST, opacity: 0.85, WebkitTextStroke: `4px ${OL}`, paintOrder: 'stroke fill', fontFamily: F }}>♪</div>
);
export const CapaSerieMusica: React.FC<{ vertical?: boolean }> = ({ vertical }) => {
  const W = vertical ? 1080 : 1920;
  const cw = vertical ? 236 : 270, ch = cw * 16 / 9;
  const pos = vertical
    ? [[34, 1010, -7], [290, 970, -2], [546, 1010, 3], [802, 970, 7]]
    : [[1150, 240, -8], [1390, 190, -2], [1620, 250, 6], [0, 0, 0]];
  const usa = vertical ? CAPAS : CAPAS.slice(0, 3);
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 70% 30%, #5A3A1C 0%, #2A1A0E 55%, #160E07 100%)', fontFamily: F, fontWeight: 900, overflow: 'hidden' }}>
      {[...Array(18)].map((_, i) => <div key={i} style={{ position: 'absolute', left: (i * 263) % W, top: -200, width: 6, height: 2400, background: 'rgba(242,193,74,.05)', transform: `rotate(${15 + (i % 4) * 4}deg)` }} />)}
      <Nota x={vertical ? 820 : 880} y={vertical ? 190 : 80} s={130} r={12} />
      <Nota x={vertical ? 60 : 60} y={vertical ? 760 : 820} s={100} r={-14} />
      <Nota x={vertical ? 900 : 1780} y={vertical ? 1700 : 870} s={90} r={8} />
      {usa.map((c, i) => {
        const [x, y, r] = pos[i];
        return <div key={c} style={{ position: 'absolute', left: x, top: y, width: cw, height: ch, borderRadius: 22, overflow: 'hidden', border: `7px solid ${OL}`, boxShadow: `0 0 0 4px ${MUST}, 0 24px 50px rgba(0,0,0,.6)`, transform: `rotate(${r}deg)` }}>
          <Img src={staticFile(`img/musicas/${c}_capa.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>;
      })}
      <div style={{ position: 'absolute', left: vertical ? 0 : 90, right: vertical ? 0 : undefined, top: vertical ? 270 : 230, textAlign: vertical ? 'center' : 'left' }}>
        <span style={{ background: MUST, color: OL, border: `6px solid ${OL}`, borderRadius: 40, padding: '8px 26px', fontSize: vertical ? 42 : 44, letterSpacing: 2 }}>🧉 BAH, TU SABIA? APRESENTA</span>
        <div style={{ marginTop: 40, fontSize: vertical ? 150 : 150, lineHeight: 0.9, color: '#fff', WebkitTextStroke: `22px ${OL}`, paintOrder: 'stroke fill', transform: 'rotate(-3deg)', textShadow: '0 0 50px rgba(242,193,74,.45)' }}>BAH,<br /><span style={{ color: MUST }}>QUE MÚSICA!</span></div>
        <div style={{ marginTop: 34, fontSize: vertical ? 46 : 52, color: '#FFF4DC', WebkitTextStroke: `9px ${OL}`, paintOrder: 'stroke fill' }}>🎵 As músicas gaúchas<br />em desenho animado</div>
        {!vertical && <div style={{ marginTop: 40, display: 'inline-block', background: 'rgba(26,18,8,.85)', border: `5px solid ${MUST}`, borderRadius: 24, padding: '12px 26px', fontSize: 36, color: '#fff' }}>Tu pede nos comentários, <span style={{ color: MUST }}>a gente anima!</span></div>}
      </div>
      {vertical && <div style={{ position: 'absolute', left: 0, right: 0, top: 1690, textAlign: 'center' }}><span style={{ display: 'inline-block', background: 'rgba(26,18,8,.85)', border: `5px solid ${MUST}`, borderRadius: 24, padding: '12px 26px', fontSize: 36, color: '#fff' }}>Tu pede, <span style={{ color: MUST }}>a gente anima!</span></span></div>}
    </AbsoluteFill>
  );
};
